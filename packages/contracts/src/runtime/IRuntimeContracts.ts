export type LayerPlane = 'background' | 'workspace' | 'hud';

export interface ILayer {
  id: string;
  name: string;
  plane: LayerPlane;
  zIndex: number;
  opacity: number;
  visible: boolean;
}

export type ComponentStatus = 'unmounted' | 'mounting' | 'running' | 'crashed' | 'error';

export interface IDesktopComponent {
  id: string;
  packageId: string;
  name: string;
  layerId: string;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  config: Record<string, unknown>;
  status: ComponentStatus;
  restartCount: number;
}

export interface IScene {
  id: string;
  name: string;
  description?: string;
  layerIds: string[];
  components: IDesktopComponent[];
  active: boolean;
}

export interface IThemeTokens {
  colors: Record<string, string>;
  typography: {
    fontFamily: string;
    fontSizeBase: number;
  };
  glassmorphism: {
    backdropBlur: number;
    surfaceOpacity: number;
    borderColor: string;
  };
  spacing: Record<string, number>;
}

export interface ITheme {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  tokens: IThemeTokens;
}

export interface IWorkspaceManifest {
  id: string;
  name: string;
  version: string;
  author?: string;
  description?: string;
  defaultSceneId: string;
  scenes: IScene[];
  theme: ITheme;
  activeSceneId: string;
}
