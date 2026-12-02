export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  avatar: string;
  npub: string;
}

/** The people shown on the About page. */
export const teamMembers: TeamMember[] = [
  {
    name: "Alex Gleason",
    role: "CEO & Co-Founder",
    bio: "Alex has over a decade of experience building social platforms, and is one of the foremost experts on ActivityPub and the Fediverse. He is still learning, and still dreaming.",
    avatar: "/assets/avatars/alex.png",
    npub: "npub1q3sle0kvfsehgsuexttt3ugjd8xdklxfwwkh559wxckmzddywnws6cd26p",
  },
  {
    name: "M. K. Fain",
    role: "Chief Strategy Officer & Co-Founder",
    bio: "M. K. is a marketing and communications consultant with a focus on nonprofits and technology. She is passionate about freedom and building spaces for silenced groups online.",
    avatar: "/assets/avatars/mk.jpg",
    npub: "npub1jvnpg4c6ljadf5t6ry0w9q0rnm4mksde87kglkrc993z46c39axsgq89sc",
  },
  {
    name: "Chad Curtis",
    role: "Head of VibeOps",
    bio: "Chad is hobbyist who enjoys creating open source solutions for everyone. He also enjoys creating art, tinkering with GNU/Linux, and playing Magic: The Gathering",
    avatar: "/assets/avatars/chad-current.png",
    npub: "npub1scvyzz02ayma34hesz62pdrd5nhsmxp74hjq8msmfs9khh3r3drsnw68d8",
  },
];
