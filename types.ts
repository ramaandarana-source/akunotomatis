
export interface AssertedEvent {
    type: string;
    url: string;
    title: string;
}

export interface RecordingStep {
    type: string;
    target?: string;
    selectors?: string[][];
    offsetX?: number;
    offsetY?: number;
    value?: string;
    key?: string;
    width?: number;
    height?: number;
    deviceScaleFactor?: number;
    isMobile?: boolean;
    hasTouch?: boolean;
    isLandscape?: boolean;
    url?: string;
    assertedEvents?: AssertedEvent[];
    expression?: string;
    timeout?: number;
}

export interface Recording {
    title: string;
    steps: RecordingStep[];
}
