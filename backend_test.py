#!/usr/bin/env python3
"""
Creator Surge A.I Backend API Testing Suite
Tests all API endpoints for functionality and integration
"""

import requests
import sys
import json
import time
from datetime import datetime

class CreatorSurgeAPITester:
    def __init__(self, base_url="https://e986ea09-38ec-4428-b8e6-fd5ea7dc70c0.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test credentials
        self.test_email = "testuser@example.com"
        self.test_password = "Test123456"
        self.test_username = "TestUser"

    def log_test(self, name, success, details="", endpoint=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "endpoint": endpoint
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    self.log_test(name, True, f"Status: {response.status_code}", endpoint)
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code} (no JSON)", endpoint)
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    error_msg = error_data.get('detail', 'Unknown error')
                except:
                    error_msg = f"HTTP {response.status_code}"
                
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}: {error_msg}", endpoint)
                return False, {}

        except requests.exceptions.Timeout:
            self.log_test(name, False, "Request timeout", endpoint)
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Request error: {str(e)}", endpoint)
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        print("\n🔍 Testing Health Check...")
        success, _ = self.run_test(
            "Health Check",
            "GET",
            "/api/health",
            200
        )
        return success

    def test_signup(self):
        """Test user signup"""
        print("\n🔍 Testing User Signup...")
        success, response = self.run_test(
            "User Signup",
            "POST",
            "/api/auth/signup",
            200,
            data={
                "email": self.test_email,
                "password": self.test_password,
                "username": self.test_username
            }
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_login(self):
        """Test user login"""
        print("\n🔍 Testing User Login...")
        success, response = self.run_test(
            "User Login",
            "POST",
            "/api/auth/login",
            200,
            data={
                "email": self.test_email,
                "password": self.test_password
            }
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        print("\n🔍 Testing Get Current User...")
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "/api/auth/me",
            200
        )
        
        if success and response.get('email') == self.test_email:
            return True
        return False

    def test_ai_tools(self):
        """Test AI tools endpoints"""
        print("\n🔍 Testing AI Tools...")
        
        # Get all tools
        success, tools = self.run_test(
            "Get AI Tools",
            "GET",
            "/api/ai-tools",
            200
        )
        
        if not success or not tools:
            return False
        
        # Test individual tool
        if len(tools) > 0:
            tool_id = tools[0]['id']
            success, _ = self.run_test(
                f"Get AI Tool {tool_id}",
                "GET",
                f"/api/ai-tools/{tool_id}",
                200
            )
            return success
        
        return True

    def test_create_influencer(self):
        """Test creating an influencer"""
        print("\n🔍 Testing Create Influencer...")
        success, response = self.run_test(
            "Create Influencer",
            "POST",
            "/api/influencers",
            200,
            data={
                "name": "Test AI Influencer",
                "description": "A test AI influencer for automated testing",
                "style": "photorealistic",
                "age": "25",
                "personality": "Friendly and engaging",
                "niche": ["tech", "lifestyle"]
            }
        )
        
        if success and response.get('id'):
            self.influencer_id = response['id']
            return True
        return False

    def test_get_influencers(self):
        """Test getting influencers"""
        print("\n🔍 Testing Get Influencers...")
        success, response = self.run_test(
            "Get Influencers",
            "GET",
            "/api/influencers",
            200
        )
        return success

    def test_text_generation(self):
        """Test AI text content generation"""
        print("\n🔍 Testing AI Text Generation...")
        success, response = self.run_test(
            "Generate Text Content",
            "POST",
            "/api/ai/generate-text",
            200,
            data={
                "template_name": "Social Media Post",
                "topic": "Morning productivity tips",
                "additional_instructions": "Keep it engaging and under 280 characters"
            }
        )
        
        if success and response.get('content'):
            print(f"   Generated content: {response['content'][:100]}...")
            return True
        return False

    def test_image_generation(self):
        """Test AI image generation"""
        print("\n🔍 Testing AI Image Generation...")
        success, response = self.run_test(
            "Generate Image",
            "POST",
            "/api/ai/generate-image",
            200,
            data={
                "prompt": "A professional headshot of a young entrepreneur",
                "style": "photorealistic",
                "emotion": "confident",
                "age": "25"
            }
        )
        
        if success and response.get('image_url'):
            print(f"   Generated image URL: {response['image_url'][:50]}...")
            return True
        return False

    def test_content_management(self):
        """Test content management endpoints"""
        print("\n🔍 Testing Content Management...")
        
        # Get content
        success, content = self.run_test(
            "Get Content",
            "GET",
            "/api/content",
            200
        )
        
        if not success:
            return False
        
        # Test filtering
        success, _ = self.run_test(
            "Get Text Content",
            "GET",
            "/api/content?content_type=text",
            200
        )
        
        return success

    def test_credits_system(self):
        """Test credits system"""
        print("\n🔍 Testing Credits System...")
        
        # Get credits
        success, response = self.run_test(
            "Get Credits",
            "GET",
            "/api/credits",
            200
        )
        
        if not success:
            return False
        
        # Add credits (simulated purchase)
        success, _ = self.run_test(
            "Add Credits",
            "POST",
            "/api/credits/add",
            200,
            data={"amount": 50}
        )
        
        return success

    def test_analytics(self):
        """Test analytics endpoint"""
        print("\n🔍 Testing Analytics...")
        success, response = self.run_test(
            "Get Analytics",
            "GET",
            "/api/analytics",
            200
        )
        
        if success and 'total_influencers' in response:
            print(f"   Analytics data: {json.dumps(response, indent=2)}")
            return True
        return False

    def test_cleanup(self):
        """Clean up test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete test influencer if created
        if hasattr(self, 'influencer_id'):
            self.run_test(
                "Delete Test Influencer",
                "DELETE",
                f"/api/influencers/{self.influencer_id}",
                200
            )

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Creator Surge A.I Backend API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Core tests
        if not self.test_health_check():
            print("❌ Health check failed - stopping tests")
            return False
        
        # Try login first (user might already exist)
        login_success = self.test_login()
        
        # If login fails, try signup
        if not login_success:
            if not self.test_signup():
                print("❌ Authentication failed - stopping tests")
                return False
        
        # Test authenticated endpoints
        if not self.test_get_me():
            print("❌ User authentication verification failed")
            return False
        
        # Test core functionality
        self.test_ai_tools()
        self.test_create_influencer()
        self.test_get_influencers()
        
        # Test AI generation (these might fail due to credits or API keys)
        print("\n🤖 Testing AI Generation Features (may require valid API keys)...")
        self.test_text_generation()
        time.sleep(2)  # Wait between AI calls
        self.test_image_generation()
        
        # Test other features
        self.test_content_management()
        self.test_credits_system()
        self.test_analytics()
        
        # Cleanup
        self.test_cleanup()
        
        return True

    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Show failed tests
        failed_tests = [r for r in self.test_results if not r['success']]
        if failed_tests:
            print(f"\n❌ Failed Tests ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = CreatorSurgeAPITester()
    
    try:
        success = tester.run_all_tests()
        tester.print_summary()
        
        # Return appropriate exit code
        return 0 if success else 1
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        tester.print_summary()
        return 1
    except Exception as e:
        print(f"\n\n💥 Unexpected error: {str(e)}")
        tester.print_summary()
        return 1

if __name__ == "__main__":
    sys.exit(main())