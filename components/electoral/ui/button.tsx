import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/electoral/utils';
const buttonVariants=cva('button inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50',{variants:{variant:{default:'button-primary',outline:'button-outline'},size:{default:'h-10 px-4',sm:'h-8 px-3'}},defaultVariants:{variant:'outline',size:'default'}});
export function Button({className,variant,size,...props}:React.ComponentProps<'button'>&VariantProps<typeof buttonVariants>){return <button className={cn(buttonVariants({variant,size,className}))} {...props}/>}
