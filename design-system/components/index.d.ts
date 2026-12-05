export interface ButtonProps { children: React.ReactNode; variant?: 'primary' | 'secondary'; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit'; }
export interface IconButtonProps { icon?: 'close' | 'plus' | 'check' | 'share' | 'upload' | 'more' | 'chevron'; label?: string; onClick?: () => void; }
export interface NavBarProps { title: string; onClose?: () => void; onSave?: () => void; saveLabel?: string; closeLabel?: string; }
export interface SectionHeadingProps { children: React.ReactNode; }
export interface HelperTextProps { children: React.ReactNode; }
export interface TextFieldProps { id?: string; error?: string; type?: string; value?: string; placeholder?: string; label?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; disabled?: boolean; }
export interface TextAreaProps { id?: string; value?: string; placeholder?: string; label?: string; onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; disabled?: boolean; }
export interface SelectRowProps { label: string; value: string; onClick?: () => void; }
export interface ToggleRowProps { id?: string; label: string; checked: boolean; onChange?: (next: boolean) => void; }
export interface SearchPreviewProps { title?: string; url?: string; description?: string; }
export interface ToastProps { status?: 'info' | 'success' | 'danger' | 'warning'; title?: string; children?: React.ReactNode; onClose?: () => void; }
export interface DialogProps { id?: string; onClose?: () => void; title: string; children: React.ReactNode; primaryLabel?: string; secondaryLabel?: string; onPrimary?: () => void; onSecondary?: () => void; }
export interface TabsProps { tabs: { id: string; label: string }[]; value: string; onChange?: (id: string) => void; }
export interface ListProps { children: React.ReactNode; }
export interface ListItemProps { title: string; subtitle?: string; trailing?: React.ReactNode; onClick?: () => void; }
export interface AvatarProps { name: string; src?: string; size?: number; }
export interface BadgeProps { status?: 'success' | 'danger' | 'warning' | 'neutral'; children: React.ReactNode; }
export interface SliderProps { id?: string; label: string; value?: number; min?: number; max?: number; step?: number; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; }
export interface SegmentedControlProps { options: { id: string; label: string }[]; value: string; onChange?: (id: string) => void; }
export interface EmptyStateProps { title: string; description?: string; action?: React.ReactNode; }
export interface SearchFieldProps { id?: string; value: string; placeholder?: string; label?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; onClear?: () => void; }
export interface CheckboxProps { id?: string; label: string; checked: boolean; onChange?: (next: boolean) => void; }
export interface RadioGroupProps { label: string; options: { id: string; label: string }[]; value?: string; onChange?: (id: string) => void; }
export interface StepperProps { label: string; value: number; min?: number; max?: number; onChange?: (n: number) => void; }
export interface ProgressBarProps { value: number; label?: string; }
export interface MenuProps { label?: string; items: { id: string; label: string; icon?: string }[]; onSelect?: (id: string) => void; onClose?: () => void; autoFocus?: boolean; }
export interface BottomSheetProps { id?: string; title: string; children: React.ReactNode; onClose?: () => void; }
export interface TooltipProps { id?: string; text: string; open?: boolean; children: React.ReactElement; }
export interface SkeletonProps { width?: number | string; height?: number | string; radius?: number; }
