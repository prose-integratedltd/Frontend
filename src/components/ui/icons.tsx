import type { LucideIcon, LucideProps } from "lucide-react";

export interface IconProps extends LucideProps {
    icon: LucideIcon | null;
}

export default function Icons({ icon: Icon, ...props }: IconProps) {
    if (!Icon) return null;

    return <Icon {...props} />;
}