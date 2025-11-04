import Image from 'next/image';
import { Github, Linkedin, Twitter } from 'lucide-react';

const team = [
  { name: 'Alex Johnson', role: 'Founder & CEO', imageUrl: 'https://picsum.photos/seed/team1/400/400', socials: { github: '#', linkedin: '#', twitter: '#' } },
  { name: 'Samantha Riviera', role: 'Lead AI Engineer', imageUrl: 'https://picsum.photos/seed/team2/400/400', socials: { github: '#', linkedin: '#', twitter: '#' } },
  { name: 'David Chen', role: 'Head of Product', imageUrl: 'https://picsum.photos/seed/team3/400/400', socials: { github: '#', linkedin: '#', twitter: '#' } },
  { name: 'Maria Garcia', role: 'Lead Designer', imageUrl: 'https://picsum.photos/seed/team4/400/400', socials: { github: '#', linkedin: '#', twitter: '#' } },
];

export default function AboutPage() {
  return (
    <div className="py-12 md:py-20">
      <div className="container px-4 md:px-6">
        {/* Mission Section */}
        <section className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-headline tracking-tighter">Our Mission</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            We believe that creativity is humanity's greatest asset. Our mission is to build tools that amplify that creativity, empowering anyone to tell their stories and build their brands in ways that were never before possible. We are at the forefront of the AI revolution, dedicated to making generative technology accessible, ethical, and transformative.
          </p>
        </section>

        {/* Team Section */}
        <section className="mt-20 md:mt-32">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-headline">Meet the Innovators</h2>
            <p className="mt-4 text-muted-foreground">
              We are a passionate team of engineers, designers, and storytellers united by a common goal: to redefine the boundaries of digital content creation.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-12">
            {team.map((member) => (
              <div key={member.name} className="text-center">
                <div className="relative w-40 h-40 mx-auto mb-4">
                  <Image src={member.imageUrl} alt={member.name} fill className="rounded-full object-cover" />
                </div>
                <h3 className="font-semibold text-lg">{member.name}</h3>
                <p className="text-primary">{member.role}</p>
                <div className="flex justify-center gap-4 mt-2">
                  <a href={member.socials.twitter} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Twitter /></a>
                  <a href={member.socials.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Linkedin /></a>
                  <a href={member.socials.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Github /></a>
                </div>
              </div>
            ))}
          </div>
        </section>

         {/* Join Us Section */}
        <section className="mt-20 md:mt-32 bg-card/60 backdrop-blur-xl border border-border/30 rounded-lg p-10 text-center">
             <h2 className="text-3xl font-headline">Join Our Journey</h2>
             <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
                We're always looking for talented individuals who are passionate about the future of AI and creativity. If you're excited by our mission, we'd love to hear from you.
             </p>
             <a href="mailto:careers@creatorsurge.ai" className="inline-block bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md mt-6 font-semibold">
                View Open Positions
             </a>
        </section>

      </div>
    </div>
  );
}

    