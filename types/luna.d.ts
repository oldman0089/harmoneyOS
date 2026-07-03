declare module 'luna-file-list' {
  export interface IFile {
    name: string
    path: string
    size: number
    isDirectory: boolean
    isSymlink: boolean
    isFile: boolean
    modifiedTime: number
    mode: number
    directory?: boolean
    mime?: string
  }
}

declare module 'luna-video-player/react' {
  const LunaVideoPlayer: any
  export default LunaVideoPlayer
}

declare module 'luna-music-player/react' {
  const LunaMusicPlayer: any
  export default LunaMusicPlayer
}

declare module 'luna-text-viewer/react' {
  const LunaTextViewer: any
  export default LunaTextViewer
}

declare module 'luna-music-visualizer/react' {
  const LunaMusicVisualizer: any
  export default LunaMusicVisualizer
}
