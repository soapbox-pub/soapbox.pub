import { Link } from 'react-router-dom';
import { ExternalLink, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { teamMembers } from '@/lib/teamData';

export function TeamSection({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Users className="h-8 w-8 text-blue-500" />
          <h2 className="text-3xl md:text-4xl font-bold font-display text-gray-900">
            Meet the Team
          </h2>
        </div>

        <Button size="lg" className="bg-azure hover:bg-azure/90 text-white" asChild>
          <Link to="/get-involved" className="inline-flex items-center">
            Want to work with us?
          </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {teamMembers.map((member) => (
          <Card key={member.npub} className="p-6 text-center hover:shadow-lg transition-shadow">
            <CardContent className="p-0">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-gray-100">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="text-lg">
                  {member.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
              <p className="text-azure font-medium mb-3">{member.role}</p>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">{member.bio}</p>

              <Button variant="outline" size="sm" asChild>
                <a
                  href={`https://ditto.pub/${member.npub}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center"
                >
                  Follow <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
