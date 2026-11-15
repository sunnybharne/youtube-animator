export const ANIMATION_SEQUENCE_STORAGE_KEY = "scene:monitor-animation-sequence:v1";

type MonitorPanel = {
  mainText: string;
  secondaryText: string | null;
  backgroundURL: string | null;
};

export type MonitorScene = [MonitorPanel, MonitorPanel, MonitorPanel];

export const monitorScene: MonitorScene = [
  {
    mainText: "AI arrived",
    secondaryText: null,
    backgroundURL: "https://cdn.sanity.io/images/4zrzovbb/website/a745ecb3c1b4db6c6dbbf16fb810d55e460f207f-2400x1260.jpg",
  },
  {
    mainText: "QWEN",
    secondaryText: null,
    backgroundURL: "https://www.searchyour.ai/archivos/qwen-ai-logo.jpg",
  },
  {
    mainText: "Money",
    secondaryText: null,
    backgroundURL: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExODMxbXMwdHI1MGUycnBzaDA1NGJpYnl5cGFtYXE3aXBhanBhbm4yZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/IJHXYdod09wguQJ9j4/giphy.gif",
  },
];
