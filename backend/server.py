import os
import uuid
import base64
from datetime import datetime, timedelta
from typing import Optional, List
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import JWTError, jwt
from dotenv import load_dotenv

load_dotenv()

# Environment variables
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
JWT_SECRET = os.getenv("JWT_SECRET", "creator-surge-ai-secret-key-2024")
EMERGENT_LLM_KEY = os.getenv("EMERGENT_LLM_KEY")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Database
db_client: AsyncIOMotorClient = None
db = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global db_client, db
    db_client = AsyncIOMotorClient(MONGO_URL)
    db = db_client.creatorsurge
    print("Connected to MongoDB")
    yield
    db_client.close()
    print("Disconnected from MongoDB")


app = FastAPI(
    title="Creator Surge A.I API",
    description="AI-powered platform for creating and managing virtual influencers",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    username: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    credits: int
    created_at: str
    avatar_url: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class InfluencerCreate(BaseModel):
    name: str
    description: str
    style: str = "photorealistic"
    age: str = "25"
    personality: str = ""
    niche: List[str] = []


class InfluencerResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: str
    style: str
    age: str
    personality: str
    niche: List[str]
    avatar_url: Optional[str] = None
    posts_count: int = 0
    followers_count: int = 0
    created_at: str


class TextContentRequest(BaseModel):
    template_name: str
    topic: str
    additional_instructions: Optional[str] = ""
    influencer_id: Optional[str] = None


class TextContentResponse(BaseModel):
    id: str
    content: str
    template_name: str
    topic: str
    created_at: str


class ImageGenerationRequest(BaseModel):
    prompt: str
    style: str = "photorealistic"
    emotion: str = "neutral"
    age: str = "25"
    influencer_id: Optional[str] = None


class ImageGenerationResponse(BaseModel):
    id: str
    image_url: str
    prompt: str
    created_at: str


class ContentItem(BaseModel):
    id: str
    type: str  # 'text', 'image', 'video'
    content: str
    metadata: dict = {}
    created_at: str
    influencer_id: Optional[str] = None


class CreditPurchase(BaseModel):
    amount: int  # Number of credits to purchase


# ==================== AUTH HELPERS ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ==================== AUTH ROUTES ====================

@app.post("/api/auth/signup", response_model=TokenResponse)
async def signup(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "username": user_data.username,
        "password_hash": get_password_hash(user_data.password),
        "credits": 100,  # Starting credits
        "avatar_url": None,
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.users.insert_one(user)
    
    # Create token
    token = create_access_token({"sub": user_id})
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            username=user["username"],
            credits=user["credits"],
            created_at=user["created_at"],
            avatar_url=user.get("avatar_url")
        )
    )


@app.post("/api/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user["id"]})
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            username=user["username"],
            credits=user["credits"],
            created_at=user["created_at"],
            avatar_url=user.get("avatar_url")
        )
    )


@app.get("/api/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        username=current_user["username"],
        credits=current_user["credits"],
        created_at=current_user["created_at"],
        avatar_url=current_user.get("avatar_url")
    )


# ==================== INFLUENCER ROUTES ====================

@app.post("/api/influencers", response_model=InfluencerResponse)
async def create_influencer(data: InfluencerCreate, current_user: dict = Depends(get_current_user)):
    influencer_id = str(uuid.uuid4())
    influencer = {
        "id": influencer_id,
        "user_id": current_user["id"],
        "name": data.name,
        "description": data.description,
        "style": data.style,
        "age": data.age,
        "personality": data.personality,
        "niche": data.niche,
        "avatar_url": None,
        "posts_count": 0,
        "followers_count": 0,
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.influencers.insert_one(influencer)
    return InfluencerResponse(**influencer)


@app.get("/api/influencers", response_model=List[InfluencerResponse])
async def get_influencers(current_user: dict = Depends(get_current_user)):
    cursor = db.influencers.find({"user_id": current_user["id"]})
    influencers = await cursor.to_list(length=100)
    return [InfluencerResponse(**inf) for inf in influencers]


@app.get("/api/influencers/{influencer_id}", response_model=InfluencerResponse)
async def get_influencer(influencer_id: str, current_user: dict = Depends(get_current_user)):
    influencer = await db.influencers.find_one({"id": influencer_id, "user_id": current_user["id"]})
    if not influencer:
        raise HTTPException(status_code=404, detail="Influencer not found")
    return InfluencerResponse(**influencer)


@app.delete("/api/influencers/{influencer_id}")
async def delete_influencer(influencer_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.influencers.delete_one({"id": influencer_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Influencer not found")
    return {"message": "Influencer deleted successfully"}


# ==================== AI CONTENT GENERATION ====================

@app.post("/api/ai/generate-text", response_model=TextContentResponse)
async def generate_text_content(data: TextContentRequest, current_user: dict = Depends(get_current_user)):
    # Check credits
    if current_user["credits"] < 5:
        raise HTTPException(status_code=402, detail="Insufficient credits")
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"text-gen-{uuid.uuid4()}",
            system_message="You are a professional content creator specializing in social media content for AI influencers. Create engaging, authentic content."
        )
        chat.with_model("gemini", "gemini-2.0-flash")
        
        prompt = f"""Create {data.template_name} content about: {data.topic}
        
Additional instructions: {data.additional_instructions}

Generate creative, engaging content suitable for social media. Be concise and impactful."""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Deduct credits
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$inc": {"credits": -5}}
        )
        
        # Save content
        content_id = str(uuid.uuid4())
        content_doc = {
            "id": content_id,
            "user_id": current_user["id"],
            "type": "text",
            "content": response,
            "template_name": data.template_name,
            "topic": data.topic,
            "influencer_id": data.influencer_id,
            "created_at": datetime.utcnow().isoformat(),
        }
        await db.content.insert_one(content_doc)
        
        return TextContentResponse(
            id=content_id,
            content=response,
            template_name=data.template_name,
            topic=data.topic,
            created_at=content_doc["created_at"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")


@app.post("/api/ai/generate-image", response_model=ImageGenerationResponse)
async def generate_image(data: ImageGenerationRequest, current_user: dict = Depends(get_current_user)):
    # Check credits
    if current_user["credits"] < 10:
        raise HTTPException(status_code=402, detail="Insufficient credits")
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"img-gen-{uuid.uuid4()}",
            system_message="You are an AI image generation assistant."
        )
        chat.with_model("gemini", "gemini-2.5-flash-image-preview").with_params(modalities=["image", "text"])
        
        full_prompt = f"{data.prompt}. Style: {data.style}. Mood/Emotion: {data.emotion}. Subject age appearance: {data.age} years old."
        
        user_message = UserMessage(text=full_prompt)
        text_response, images = await chat.send_message_multimodal_response(user_message)
        
        if not images or len(images) == 0:
            raise HTTPException(status_code=500, detail="No image was generated")
        
        # Get the first image
        img_data = images[0]
        image_base64 = img_data['data']
        mime_type = img_data.get('mime_type', 'image/png')
        
        # Create data URL
        image_url = f"data:{mime_type};base64,{image_base64}"
        
        # Deduct credits
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$inc": {"credits": -10}}
        )
        
        # Save to database
        image_id = str(uuid.uuid4())
        image_doc = {
            "id": image_id,
            "user_id": current_user["id"],
            "type": "image",
            "image_url": image_url,
            "prompt": data.prompt,
            "style": data.style,
            "influencer_id": data.influencer_id,
            "created_at": datetime.utcnow().isoformat(),
        }
        await db.content.insert_one(image_doc)
        
        return ImageGenerationResponse(
            id=image_id,
            image_url=image_url,
            prompt=data.prompt,
            created_at=image_doc["created_at"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")


# ==================== CONTENT MANAGEMENT ====================

@app.get("/api/content", response_model=List[ContentItem])
async def get_content(content_type: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {"user_id": current_user["id"]}
    if content_type:
        query["type"] = content_type
    
    cursor = db.content.find(query).sort("created_at", -1)
    items = await cursor.to_list(length=100)
    
    result = []
    for item in items:
        result.append(ContentItem(
            id=item["id"],
            type=item["type"],
            content=item.get("content") or item.get("image_url", ""),
            metadata={
                "template_name": item.get("template_name"),
                "topic": item.get("topic"),
                "prompt": item.get("prompt"),
                "style": item.get("style"),
            },
            created_at=item["created_at"],
            influencer_id=item.get("influencer_id")
        ))
    return result


@app.delete("/api/content/{content_id}")
async def delete_content(content_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.content.delete_one({"id": content_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Content not found")
    return {"message": "Content deleted successfully"}


# ==================== CREDITS ====================

@app.get("/api/credits")
async def get_credits(current_user: dict = Depends(get_current_user)):
    return {"credits": current_user["credits"]}


@app.post("/api/credits/add")
async def add_credits(data: CreditPurchase, current_user: dict = Depends(get_current_user)):
    # In production, this would integrate with Stripe
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$inc": {"credits": data.amount}}
    )
    user = await db.users.find_one({"id": current_user["id"]})
    return {"credits": user["credits"], "message": f"Added {data.amount} credits"}


# ==================== AI TOOLS ====================

AI_TOOLS = [
    {
        "id": "text-content",
        "name": "Text Content Generator",
        "description": "Generate scripts, captions, bios, tweets, and threads using AI",
        "icon": "FileText",
        "credits_cost": 5,
        "category": "content"
    },
    {
        "id": "image-generator",
        "name": "AI Image Generator",
        "description": "Generate stunning images for your AI influencer",
        "icon": "Image",
        "credits_cost": 10,
        "category": "media"
    },
    {
        "id": "headshot-generator",
        "name": "AI Headshot Generator",
        "description": "Create professional AI influencer headshots with different styles",
        "icon": "User",
        "credits_cost": 15,
        "category": "media"
    },
    {
        "id": "content-calendar",
        "name": "Content Calendar Planner",
        "description": "AI-powered content calendar planning and scheduling",
        "icon": "Calendar",
        "credits_cost": 5,
        "category": "planning"
    },
    {
        "id": "engagement-analyzer",
        "name": "Engagement Analyzer",
        "description": "Analyze and optimize your content engagement",
        "icon": "BarChart",
        "credits_cost": 5,
        "category": "analytics"
    },
]


@app.get("/api/ai-tools")
async def get_ai_tools():
    return AI_TOOLS


@app.get("/api/ai-tools/{tool_id}")
async def get_ai_tool(tool_id: str):
    tool = next((t for t in AI_TOOLS if t["id"] == tool_id), None)
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    return tool


# ==================== ANALYTICS ====================

@app.get("/api/analytics")
async def get_analytics(current_user: dict = Depends(get_current_user)):
    # Get counts
    influencer_count = await db.influencers.count_documents({"user_id": current_user["id"]})
    content_count = await db.content.count_documents({"user_id": current_user["id"]})
    text_count = await db.content.count_documents({"user_id": current_user["id"], "type": "text"})
    image_count = await db.content.count_documents({"user_id": current_user["id"], "type": "image"})
    
    return {
        "total_influencers": influencer_count,
        "total_content": content_count,
        "text_content": text_count,
        "image_content": image_count,
        "credits_used": 100 - current_user["credits"],
        "credits_remaining": current_user["credits"],
    }


# ==================== HEALTH CHECK ====================

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "Creator Surge A.I API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
