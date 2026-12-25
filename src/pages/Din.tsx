import { AppWindow, CalendarDays, Code2, Cpu, Folder, Globe, HardDrive, KeyRound, LayoutGrid, Mail, Palette, Settings, Share2, Smartphone, Undo2, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Band, Heading, Pill, Pills, Shot } from "@/components/site";
import { NetworkField, type FieldEdge, type FieldNode } from "@/components/network/NetworkField";
import { LaptopFilm } from "@/components/scene/LaptopFilm";
import { OneLogin } from "@/components/din/OneLogin";
import { RemoteRide } from "@/components/din/RemoteRide";
import { Stories } from "@/components/din/Stories";
import { WorkBlocks } from "@/components/din/WorkBlocks";
import { DinFace } from "@/components/din/DinFace";
import { EverydayApps } from "@/components/din/EverydayApps";
import { useSEO } from "@/hooks/useSEO";

const DOWNLOAD = "https://din.computer/download/";
const SOURCE = "https://gitworkshop.dev/npub10qdp2fc9ta6vraczxrcs8prqnv69fru2k6s2dj48gqjcylulmtjsg9arpj/din";

const apps = ["Mail", "Calendar", "Messages", "Passwords", "Web browser", "Word processor", "Spreadsheet", "Slides", "Photo editor", "Video studio", "Media player", "Games", "Wallet"];

const part = (label: string, x: number, y: number, r: number, color: string, Icon: LucideIcon): FieldNode => ({
  id: label, x, y, r, color, label, inside: <Icon className="h-[46%] w-[46%] text-soap-ink" strokeWidth={2.25} aria-hidden="true" />,
});
/** Din in the middle of the computer, tied to the parts it runs. */
const computer: FieldNode[] = [
  part("Files", 150, 150, 74, "#19e0ea", Folder),
  part("Mail", 420, 95, 70, "#ffffff", Mail),
  part("Web", 710, 140, 80, "#ff8a1f", Globe),
  part("Settings", 820, 400, 70, "#ff4f98", Settings),
  part("Apps", 720, 660, 80, "#19e0ea", LayoutGrid),
  part("Phone", 425, 715, 68, "#ffffff", Smartphone),
  part("Calendar", 145, 640, 76, "#ff8a1f", CalendarDays),
  part("Accounts", 75, 395, 64, "#ff4f98", KeyRound),
  { id: "din", x: 445, y: 400, r: 168, color: "#2ee66b", inside: <DinFace /> },
];
const wires: FieldEdge[] = computer.slice(0, -1).map((n) => ({ a: "din", b: n.id }));

const hacks = [
  { icon: Code2, color: "#2ee66b", title: "Rewrite the source code", body: "Your computer keeps a full copy of Din's code. The assistant edits the code, rebuilds the system, and keeps your changes when Din updates." },
  { icon: Undo2, color: "#ffd234", title: "Undo any experiment", body: "Your last five systems stay in the boot menu. Restart into the one that worked, and keep going." },
  { icon: Palette, color: "#ff4f98", title: "Design your own theme", body: "Change the wallpaper, colors, fonts, icons, and widgets together, or install a theme another Din user made." },
  { icon: Share2, color: "#19e0ea", title: "Share your best hacks", body: "Publish themes, icons, widgets, and apps straight to other Din users, without asking a company for permission." },
];

const yours = [
  { icon: Cpu, color: "#ffd234", title: "Your AI", body: "Connect your Claude plan, use Shakespeare AI credits, or run a private model on your own computer." },
  { icon: KeyRound, color: "#19e0ea", title: "Your account", body: "Sign in with a key only you hold. No company can lock you out or shut your account down." },
  { icon: HardDrive, color: "#ff4f98", title: "Your files", body: "Keep files on your computer, and store encrypted backups on servers you choose." },
  { icon: AppWindow, color: "#a6db3c", title: "Your apps", body: "Install apps straight from the developers who make them, or build and share your own." },
];

const facts = [
  { name: "Release", value: "Version 1 is coming in 2027. The early preview is available now." },
  { name: "Early preview", value: "Version 0.1, with new features and fixes still on the way" },
  { name: "Price", value: "Free, and open source under the AGPL-3.0" },
  { name: "Runs on", value: "64-bit PCs, from a 3 GB USB stick image" },
  { name: "Live USB", value: "Boot from the USB stick to test Din without touching your disk" },
  { name: "Install options", value: "Alongside Windows or on the whole disk, with optional encryption" },
  { name: "AI models", value: "Your Claude plan, Shakespeare AI credits, or a local model" },
  { name: "Other Linux systems", value: "Available as a desktop session for Debian, Ubuntu, Fedora, Arch, and NixOS" },
];

export default function Din() {
  useSEO({
    title: "DinOS - The AI Operating System | Soapbox",
    description:
      "DinOS puts you in control: a free, open source operating system with AI at the center. Say what you want, and your whole computer goes to work for you.",
    type: "website",
    image: "/assets/og/din.jpg",
    keywords: "dinos, din, ai operating system, linux, nixos, ai assistant, nostr, open source operating system, local ai, soapbox",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "DinOS",
      description: "A free, open source operating system with an assistant that can work the whole computer.",
      applicationCategory: "OperatingSystem",
      operatingSystem: "DinOS",
      url: "https://din.computer",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Organization", name: "Soapbox" },
    },
  });

  return (
    <Layout>
      <section className="overflow-hidden bg-soap-cyan px-5 pb-20 pt-10 text-soap-ink sm:px-8 sm:pt-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-end gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <h1 className="text-balance font-display text-[3.5rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl sm:leading-[0.93] xl:text-[5.5rem]">DinOS puts you in&nbsp;control</h1>
            <div>
              <p className="max-w-xl text-pretty text-xl font-medium leading-snug sm:text-2xl sm:leading-snug">
                Meet the operating system with AI at the center. Finish your work faster, build your biggest ideas, and own your whole computer. <strong className="font-extrabold">Version 1 is coming in 2027.</strong>
              </p>
              <Pills className="mt-5">
                <Pill to={DOWNLOAD}>Try the early preview</Pill>
                <Pill to="#more" look="white">Discover DinOS</Pill>
              </Pills>
            </div>
          </div>
          {/* Sized by the window's height as well as its width. */}
          <div className="relative mx-auto mt-9 w-full max-w-[max(560px,min(100%,calc((100svh-350px)*1.62)))]">
            <span aria-hidden="true" className="absolute -left-1 bottom-[8%] z-10 block h-20 w-20 rounded-full border-[6px] border-white bg-soap-green sm:-left-10 sm:h-36 sm:w-36 sm:border-[10px]"><DinFace /></span>
            <LaptopFilm
              src="/assets/din/film.mp4"
              poster="/assets/din/film-start.webp"
              still="/assets/din/film-still.webp"
              label="Din clears an inbox, builds a space game, sends a stack of invoices, and makes a beat machine, then changes the look of the whole desktop"
            />
          </div>
        </div>
      </section>

      <Band tone="yellow" id="more" className="scroll-mt-16">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Heading title="One AI for your entire computer" size="xl">
            <p>
              Other AI lives in a chat window. Din runs your apps, files, settings, and accounts, so you can hand over whole projects and get finished work back.
            </p>
          </Heading>
          <NetworkField width={900} height={800} nodes={computer} edges={wires} lineWidth={28} activeLine="#0a8cf0" lively labels labelClassName="text-sm sm:text-lg" className="w-full" />
        </div>
      </Band>

      <Band tone="green" inner="max-w-7xl">
        <Heading title="Finish your week by noon on Monday" size="xl">
          <p>
            Work feels like a game when you're winning. Hand Din the email, the invoices, and the reports, then watch the whole pile disappear.
          </p>
        </Heading>
        <div className="mt-10 xl:-mt-52"><WorkBlocks /></div>
      </Band>

      <section className="overflow-hidden bg-soap-blue text-white">
        <div className="px-5 pt-20 sm:px-8 sm:pt-28"><div className="mx-auto max-w-7xl">
          <Heading title="Run your business from a mountaintop" size="xl">
            <p>
              Din Remote puts your computer in your pocket. Send a job from your phone, and Din finishes the work at home while you're out living your life.
            </p>
          </Heading>
        </div></div>
        <div className="mt-6 sm:-mt-24"><RemoteRide /></div>
      </section>

      <Band>
        <Heading title="Dream big, launch fast" size="xl">
          <p>
            Din gives you the skills of a designer, a developer, a marketer, and a bookkeeper. Bring your talent, and turn your idea into your day job.
          </p>
        </Heading>
        <div className="mt-12"><Stories /></div>
      </Band>

      <Band tone="violet">
        <Heading title="Hack your entire operating system" size="xl">
          <p>
            Windows and macOS hand you a settings menu. Din hands you the whole machine. Ask for a new layout, a new feature, or a wild idea, and Din rebuilds your computer around you.
          </p>
        </Heading>
        <LaptopFilm
          className="mx-auto mt-12 max-w-5xl"
          src="/assets/din/hack.mp4"
          poster="/assets/din/hack-start.webp"
          still="/assets/din/hack-still.webp"
          label="Requests change a Din desktop one after another: a huge Dock, a sidebar, tiled windows, exploding windows, a rainbow mouse, and three new themes"
        />
        <ul className="mt-24 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {hacks.map(({ icon: Icon, color, title, body }) => (
            <li key={title} className="flex gap-5">
              <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[6px] border-white text-soap-ink" style={{ backgroundColor: color }}><Icon className="h-7 w-7" strokeWidth={2.25} /></span>
              <div className="min-w-0">
                <h3 className="font-display text-3xl font-bold leading-tight">{title}</h3>
                <p className="mt-1.5 max-w-md text-lg leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="ink">
        <Heading title="Own your computer, your data, and your AI" size="xl">
          <p>
            Windows belongs to Microsoft, and macOS belongs to Apple. DinOS belongs to you.
          </p>
        </Heading>
        <ul className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {yours.map(({ icon: Icon, color, title, body }) => (
            <li key={title} className="flex gap-5">
              <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-white text-soap-ink" style={{ backgroundColor: color }}><Icon className="h-9 w-9" strokeWidth={2.25} /></span>
              <div className="min-w-0">
                <h3 className="font-display text-3xl font-bold leading-tight">{title}</h3>
                <p className="mt-1.5 max-w-md text-lg leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ul>
        <Pills><Pill to={SOURCE} look="yellow">Read the source code</Pill></Pills>
      </Band>

      <Band tone="blue" id="login">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <Heading title="Log in to any Nostr app with one click" size="xl">
              <p>
                Din is a built-in Nostr signer. Create one account, and your name, friends, and posts follow you into thousands of apps on your computer and your phone.
              </p>
              <p className="mt-4">
                Find your next favorite in Din's App Store, where developers publish apps, themes, icons, and cursors straight to you.
              </p>
            </Heading>
            <Pills>
              <Pill to="/toybox" look="yellow">Explore our apps</Pill>
              <Pill to="/blog/nostr101" look="line">What is Nostr?</Pill>
            </Pills>
          </div>
          <OneLogin />
        </div>
      </Band>

      <Band tone="pink">
        <Heading title="Keep your favorite apps and devices" size="xl">
          <p>
            Switch to DinOS without giving up the apps you use each day. Din connects to your messages, music, games, inboxes, phone, and TV.
          </p>
        </Heading>
        <div className="mt-12"><EverydayApps /></div>
      </Band>

      <Band>
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
          <div>
            <Heading title="A complete operating system">
              <p>Open DinOS and get to work. Linux programs run in Din's windows, many Windows programs run too, and you can keep Windows installed on the same computer.</p>
            </Heading>
            <p className="mt-8 font-display text-2xl font-bold leading-[1.45]">
              {apps.map((a, i) => (
                <span key={a}>
                  <span className="whitespace-nowrap">{a}</span>
                  {i < apps.length - 1 && <span aria-hidden="true" className="mx-[0.4em] inline-block h-[0.42em] w-[0.42em] rounded-full align-[0.12em]" style={{ backgroundColor: ["#ff4f98", "#0a8cf0", "#ffd234", "#2ee66b", "#7c52e0"][i % 5] }} />}
                  {" "}
                </span>
              ))}
            </p>
          </div>
          <Shot src="/assets/din/hack-still.webp" alt="A Din desktop with a galaxy theme, running a space game and a beat machine" className="border-soap-green bg-soap-green" />
        </div>
      </Band>

      <Band tone="mist">
        <Heading title="Requirements and installation" />
        <dl className="mt-12 grid gap-x-14 gap-y-9 md:grid-cols-2">
          {facts.map((f) => (
            <div key={f.name} className="border-t-[4px] border-soap-ink pt-4">
              <dt className="font-display text-2xl font-bold">{f.name}</dt>
              <dd className="mt-1 text-lg leading-relaxed">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Band>

      <Band tone="yellow">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <Heading title="DinOS version 1 is coming in 2027" size="xl">
              <p>Get a head start with the early preview. Run DinOS from a USB stick for free, and your current system stays untouched.</p>
            </Heading>
            <Pills>
              <Pill to={DOWNLOAD}>Try the early preview</Pill>
              <Pill to="https://din.computer" look="line">Visit din.computer</Pill>
            </Pills>
          </div>
          <span className="mx-auto block aspect-square w-full max-w-[340px] rounded-full border-[16px] border-white bg-soap-green"><DinFace /></span>
        </div>
      </Band>
    </Layout>
  );
}
