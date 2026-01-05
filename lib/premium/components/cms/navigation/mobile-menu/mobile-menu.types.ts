import { CMSComponentProps } from '../../_core/types';
import { type MenuItem } from '@/lib/premium/components/cms/_core/value-objects';

export interface MobileMenuContent {
  menuItems: MenuItem[];
  position?: 'left' | 'right';
  animation?: 'slide' | 'fade';
}

export interface MobileMenuProps extends CMSComponentProps {
  content: MobileMenuContent;
}