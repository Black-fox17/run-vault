/**
 * @runvault/ui - Reusable component library for RunVault dashboards and notebook extensions.
 */

export { cn } from "./lib/cn";
export { computeNiceTicks, downsampleMetricPoints } from "./lib/downsample";

export {
  formatRunStatusLabel,
  isActiveRunStatus,
  isTerminalRunStatus,
  THEME_TOKENS,
  UI_PACKAGE_VERSION,
  type CheckpointIntegrityStatus,
  type MetricPoint,
  type MetricSeries,
  type ResolvedTheme,
  type RunStatus,
  type StorageHealthStatus,
  type ThemeMode,
} from "./tokens/theme";

export { Badge, type BadgeProps, type BadgeVariant } from "./components/Badge";
export {
  Breadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbsProps,
} from "./components/Breadcrumbs";
export {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./components/Button";
export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardContentProps,
  type CardDescriptionProps,
  type CardFooterProps,
  type CardHeaderProps,
  type CardProps,
  type CardTitleProps,
} from "./components/Card";
export { Dialog, type DialogProps } from "./components/Dialog";
export {
  DropdownMenu,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from "./components/DropdownMenu";
export { EmptyState, type EmptyStateProps } from "./components/EmptyState";
export {
  Input,
  Label,
  Select,
  type InputProps,
  type LabelProps,
  type SelectOption,
  type SelectProps,
} from "./components/Input";
export {
  LoadingState,
  Skeleton,
  type LoadingStateProps,
  type SkeletonProps,
} from "./components/LoadingState";
export {
  MetricCard,
  type MetricCardProps,
  type MetricTrend,
} from "./components/MetricCard";
export { MetricChart, type MetricChartProps } from "./components/MetricChart";
export { NavItem, type NavItemProps } from "./components/NavItem";
export {
  CheckpointStatusBadge,
  StatusBadge,
  StorageStatusBadge,
  type CheckpointStatusBadgeProps,
  type StatusBadgeProps,
  type StorageStatusBadgeProps,
} from "./components/StatusBadge";
export {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
  type TableBodyProps,
  type TableCellProps,
  type TableHeaderProps,
  type TableHeadProps,
  type TableProps,
  type TableRowProps,
} from "./components/Table";
export {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
} from "./components/Tabs";
export { Tooltip, type TooltipProps } from "./components/Tooltip";
