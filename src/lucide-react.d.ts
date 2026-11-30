// Ambient types for `lucide-react`.
//
// The installed lucide-react build (1.84.0) ships no declaration files: every
// "types" entry in its package.json points at a file that does not exist, so
// `tsc --noEmit` fails with TS7016 for each icon import. Declare the icons the
// app actually imports so they stay type-checked instead of becoming `any`.
declare module 'lucide-react' {
  import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    absoluteStrokeWidth?: boolean;
  }

  export type LucideIcon = ForwardRefExoticComponent<
    LucideProps & RefAttributes<SVGSVGElement>
  >;

  export const Activity: LucideIcon;
  export const AlertCircle: LucideIcon;
  export const AlertTriangle: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const Award: LucideIcon;
  export const BookOpen: LucideIcon;
  export const Bookmark: LucideIcon;
  export const Bot: LucideIcon;
  export const Calculator: LucideIcon;
  export const Check: LucideIcon;
  export const CheckCircle: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const ChevronLeft: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const Circle: LucideIcon;
  export const Clock: LucideIcon;
  export const Compass: LucideIcon;
  export const Copy: LucideIcon;
  export const Database: LucideIcon;
  export const Dna: LucideIcon;
  export const Download: LucideIcon;
  export const DownloadCloud: LucideIcon;
  export const Droplet: LucideIcon;
  export const ExternalLink: LucideIcon;
  export const Eye: LucideIcon;
  export const FileCheck2: LucideIcon;
  export const FileText: LucideIcon;
  export const Flag: LucideIcon;
  export const Flame: LucideIcon;
  export const FlaskConical: LucideIcon;
  export const FlaskRound: LucideIcon;
  export const HardDrive: LucideIcon;
  export const Heart: LucideIcon;
  export const HeartPulse: LucideIcon;
  export const Layers: LucideIcon;
  export const Lightbulb: LucideIcon;
  export const Loader2: LucideIcon;
  export const Mic: LucideIcon;
  export const MicOff: LucideIcon;
  export const Pause: LucideIcon;
  export const PieChart: LucideIcon;
  export const Play: LucideIcon;
  export const RefreshCw: LucideIcon;
  export const Repeat: LucideIcon;
  export const RotateCcw: LucideIcon;
  export const RotateCw: LucideIcon;
  export const Save: LucideIcon;
  export const Send: LucideIcon;
  export const Settings: LucideIcon;
  export const Shield: LucideIcon;
  export const ShieldAlert: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const Smartphone: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Square: LucideIcon;
  export const Target: LucideIcon;
  export const Terminal: LucideIcon;
  export const TrendingUp: LucideIcon;
  export const Type: LucideIcon;
  export const Upload: LucideIcon;
  export const Vibrate: LucideIcon;
  export const Volume2: LucideIcon;
  export const Wifi: LucideIcon;
  export const WifiOff: LucideIcon;
  export const X: LucideIcon;
  export const XCircle: LucideIcon;
  export const Zap: LucideIcon;
}
