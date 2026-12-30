import {
  BookOpen,
  Calculator,
  Calendar,
  FileText,
  Folder,
  Globe,
  HardDrive,
  Mail,
  Map as MapIcon,
  MessageSquare,
  Music,
  Newspaper,
  PenTool,
  Play,
  Send,
  Settings,
  Shield,
  Table,
  Terminal,
  Youtube,
} from 'lucide-react';
import { ShortcutIconKey } from '../data/shortcuts';

interface IconGlyphProps {
  name: ShortcutIconKey;
  className?: string;
}

export function IconGlyph({ name, className = 'h-5 w-5' }: IconGlyphProps) {
  switch (name) {
    case 'youtube':
      return <Youtube className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'hard-drive':
      return <HardDrive className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'table':
      return <Table className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'map':
      return <MapIcon className={className} />;
    case 'message-square':
      return <MessageSquare className={className} />;
    case 'send':
      return <Send className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'play':
      return <Play className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'pen-tool':
      return <PenTool className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'folder':
      return <Folder className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'newspaper':
      return <Newspaper className={className} />;
    case 'globe':
    default:
      return <Globe className={className} />;
  }
}

export const ICON_OPTIONS: { key: ShortcutIconKey; label: string }[] = [
  { key: 'globe', label: 'เว็บ' },
  { key: 'file-text', label: 'เอกสาร' },
  { key: 'hard-drive', label: 'คลาวด์' },
  { key: 'youtube', label: 'วิดีโอ' },
  { key: 'mail', label: 'อีเมล' },
  { key: 'calendar', label: 'ปฏิทิน' },
  { key: 'map', label: 'แผนที่' },
  { key: 'message-square', label: 'แชท' },
  { key: 'music', label: 'เพลง' },
  { key: 'book-open', label: 'อ่าน' },
  { key: 'pen-tool', label: 'วาด/จด' },
  { key: 'terminal', label: 'เครื่องมือ' },
];
