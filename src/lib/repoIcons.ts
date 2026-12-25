import type { IconType } from "react-icons";
import { FaGitAlt, FaGithub, FaGitlab } from "react-icons/fa6";
import type { RepoHost } from "@/lib/showcaseApps";

/** The logo on a source code link. Nostr Git repos use the plain Git logo. */
export const repoIcons: Record<RepoHost, IconType> = { github: FaGithub, gitlab: FaGitlab, ngit: FaGitAlt };
