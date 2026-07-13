export type BreadcrumbFn = (match: {
    params: Record<string, string | undefined>;
}) => React.ReactNode;

export interface BreadcrumbHandle {
    breadcrumb:
        | string
        | ((match: {
              params: Record<string, string | undefined>;
          }) => React.ReactNode);
}
