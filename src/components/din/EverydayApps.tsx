import type { IconType } from "react-icons";
import { PiMicrosoftOutlookLogoFill } from "react-icons/pi";
import { Si1Password, SiAndroid, SiApple, SiAppletv, SiBitwarden, SiGmail, SiGooglechrome, SiIcloud, SiImmich, SiJellyfin, SiNextcloud, SiRoku, SiSignal, SiSpotify, SiSteam, SiTelegram } from "react-icons/si";

/* Each line is something Din does today. README.md in Din's source has the details. */
const items: Array<{ name: string; body: string; icons: Array<[IconType, string]> }> = [
  { name: "Signal and Telegram", icons: [[SiSignal, "#3a76f0"], [SiTelegram, "#26a5e4"]], body: "Chat in windows of their own, with your messages in Din's notifications." },
  { name: "Gmail, Outlook, and iCloud", icons: [[SiGmail, "#ea4335"], [PiMicrosoftOutlookLogoFill, "#0a64c0"], [SiIcloud, "#3693f3"]], body: "Bring all your inboxes into one app, and let Din help with the replies." },
  { name: "iPhone and Android", icons: [[SiApple, "#1d0f30"], [SiAndroid, "#2ba84a"]], body: "Text from your computer, and fill in verification codes without picking up your phone." },
  { name: "Chrome extensions", icons: [[SiGooglechrome, "#4285f4"]], body: "Install your favorites from the Chrome Web Store, right in Din's browser." },
  { name: "Spotify", icons: [[SiSpotify, "#16a34a"]], body: "Play, pause, and skip from Din's volume menu while you work." },
  { name: "Steam", icons: [[SiSteam, "#1b2838"]], body: "Launch a full-screen game, and your computer switches to performance mode." },
  { name: "Apple TV and Roku", icons: [[SiAppletv, "#1d0f30"], [SiRoku, "#662d91"]], body: "Turn your TV into a second screen, without a cable." },
  { name: "1Password and Bitwarden", icons: [[Si1Password, "#0572ec"], [SiBitwarden, "#175ddc"]], body: "Import your saved logins, and Din signs in to websites for you." },
  { name: "Immich, Jellyfin, and Nextcloud", icons: [[SiImmich, "#ed4c18"], [SiJellyfin, "#7c52e0"], [SiNextcloud, "#0082c9"]], body: "Run your own photo library, movie collection, and file storage on your computer." },
];

/** The apps, phones, and TVs people already have, and what Din does with each. */
export function EverydayApps() {
  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map(({ name, body, icons }) => (
        <li key={name} className="rounded-[2rem] bg-white p-7 text-soap-ink">
          <span aria-hidden="true" className="flex">
            {icons.map(([Icon, color], i) => (
              <span key={color + i} className="-mr-3 flex h-[72px] w-[72px] items-center justify-center rounded-full border-[6px] border-white text-white" style={{ backgroundColor: color }}>
                <Icon className="h-8 w-8" />
              </span>
            ))}
          </span>
          <h3 className="mt-5 font-display text-2xl font-extrabold leading-tight">{name}</h3>
          <p className="mt-2 text-lg leading-snug">{body}</p>
        </li>
      ))}
    </ul>
  );
}
