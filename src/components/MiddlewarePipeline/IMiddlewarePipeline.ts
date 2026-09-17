import type { StageCategory } from "../Sheet/ISheet";

export interface Stage {
    title: string;
    description: string;
    category: StageCategory;
}