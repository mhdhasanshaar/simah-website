import { useContext } from 'react';
import { iconMask } from '../three/svg/brandArtwork';
import { worlds } from '../config/pages';
import { siteUrl } from '../sitePath';
import { MenuNavigation, SiteMenu } from './SiteMenu';
import type { DivisionId } from '../config/universeData';
import '../styles/header.css';

interface InnerHeaderProps {
  onBack: () => void;
  onContact?: () => void;
  backLabel?: string;
  contactLabel?: string;
  division?: string;
}

export function SiteHeader({world, docked, inner}: {
  world: DivisionId | null;
  docked: boolean;
  inner?: InnerHeaderProps;
}) {
  const navigation = useContext(MenuNavigation);
  return <header className={inner ? 'world-header inner-header' : 'world-header'}>
    <a className="world-name" data-docked={docked} href={docked ? siteUrl(world ? worlds[world].path : '/') : undefined}
      aria-label={inner ? `العودة إلى رئيسية ${world ? worlds[world].label : 'سِمة'}` : 'بداية الصفحة'} aria-hidden={!docked}
      onClick={event => {
        if (!navigation || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigation.navigate(world, 'hero');
      }}>
      <span className="world-mark" data-logo={world ?? 'home'} style={{maskImage: iconMask(world ?? 'agency')}} aria-hidden="true"/>
    </a>
    <SiteMenu {...inner}/>
  </header>;
}

export function InnerHeader(props: InnerHeaderProps) {
  const navigation = useContext(MenuNavigation);
  return <SiteHeader world={navigation?.world ?? null} docked inner={props}/>;
}

// Standalone studio tools use the same menu, with full-page navigation.
export function StudioToolHeader({back}: {back: string}) {
  return <MenuNavigation.Provider value={{
    world: 'studio',
    navigate: (world, anchor) => location.assign(siteUrl(world ? worlds[world].path : '/') + (anchor ? '#' + anchor : '')),
  }}>
    <InnerHeader backLabel="العودة للمعرض" onBack={() => location.assign(back)}/>
  </MenuNavigation.Provider>;
}
