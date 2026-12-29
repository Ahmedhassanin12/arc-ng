import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AlertDemo } from './demos/ui/alert';
import { AvatarDemo } from './demos/ui/avatar';
import { BadgeDemo } from './demos/ui/badge';
import { ButtonDemo } from './demos/ui/button';
import { CalendarDemo } from './demos/ui/calendar';
import { CardDemo } from './demos/ui/card';
import { CheckboxDemo } from './demos/ui/checkbox';
import { AlertDialogDemo } from './demos/ui/alert-dialog';
import { CollapsibleDemo } from './demos/ui/collapsible';
import { ComboboxDemo } from './demos/ui/combobox';
import { CommandDemo } from './demos/ui/command';
import { CopyButtonDemo } from './demos/ui/copy-button';
import { CountUpDemo } from './demos/ui/count-up';
import { DatePickerDemo } from './demos/ui/date-picker';
import { DialogDemo } from './demos/ui/dialog';
import { DropdownMenuDemo } from './demos/ui/dropdown-menu';
import { FieldDemo } from './demos/ui/field';
import { InputDemo } from './demos/ui/input';
import { InputGroupDemo } from './demos/ui/input-group';
import { LabelDemo } from './demos/ui/label';
import { MetricDeltaDemo } from './demos/ui/metric-delta';
import { PopoverDemo } from './demos/ui/popover';
import { ProgressDemo } from './demos/ui/progress';
import { RadioGroupDemo } from './demos/ui/radio-group';
import { SegmentedDemo } from './demos/ui/segmented';
import { SelectDemo } from './demos/ui/select';
import { SeparatorDemo } from './demos/ui/separator';
import { SheetDemo } from './demos/ui/sheet';
import { SkeletonDemo } from './demos/ui/skeleton';
import { SliderDemo } from './demos/ui/slider';
import { SonnerDemo } from './demos/ui/sonner';
import { SparklineDemo } from './demos/ui/sparkline';
import { SwitchDemo } from './demos/ui/switch';
import { TableDemo } from './demos/ui/table';
import { TabsDemo } from './demos/ui/tabs';
import { TextareaDemo } from './demos/ui/textarea';
import { TooltipDemo } from './demos/ui/tooltip';

/** Live demo of a component. Each demo loads on its own, so a page downloads only what it shows. */
@Component({
  selector: 'app-component-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AlertDemo,
    AvatarDemo,
    BadgeDemo,
    ButtonDemo,
    CalendarDemo,
    CardDemo,
    CheckboxDemo,
    CollapsibleDemo,
    AlertDialogDemo,
    ComboboxDemo,
    CommandDemo,
    CopyButtonDemo,
    CountUpDemo,
    DatePickerDemo,
    DialogDemo,
    DropdownMenuDemo,
    FieldDemo,
    InputDemo,
    InputGroupDemo,
    LabelDemo,
    MetricDeltaDemo,
    PopoverDemo,
    ProgressDemo,
    RadioGroupDemo,
    SegmentedDemo,
    SelectDemo,
    SeparatorDemo,
    SheetDemo,
    SkeletonDemo,
    SliderDemo,
    SonnerDemo,
    SparklineDemo,
    SwitchDemo,
    TableDemo,
    TabsDemo,
    TextareaDemo,
    TooltipDemo,
  ],
  host: { class: 'contents' },
  template: `
    @switch (name()) {
      @case ('button') {
        @defer (on immediate; hydrate on immediate) {
          <app-button-demo class="flex w-full justify-center" />
        }
      }
      @case ('copy-button') {
        @defer (on immediate; hydrate on immediate) {
          <app-copy-button-demo class="flex w-full justify-center" />
        }
      }
      @case ('combobox') {
        @defer (on immediate; hydrate on immediate) {
          <app-combobox-demo class="flex w-full justify-center" />
        }
      }
      @case ('command') {
        @defer (on immediate; hydrate on immediate) {
          <app-command-demo class="flex w-full justify-center" />
        }
      }
      @case ('dropdown-menu') {
        @defer (on immediate; hydrate on immediate) {
          <app-dropdown-menu-demo class="flex w-full justify-center" />
        }
      }
      @case ('input') {
        @defer (on immediate; hydrate on immediate) {
          <app-input-demo class="flex w-full justify-center" />
        }
      }
      @case ('input-group') {
        @defer (on immediate; hydrate on immediate) {
          <app-input-group-demo class="flex w-full justify-center" />
        }
      }
      @case ('label') {
        @defer (on immediate; hydrate on immediate) {
          <app-label-demo class="flex w-full justify-center" />
        }
      }
      @case ('field') {
        @defer (on immediate; hydrate on immediate) {
          <app-field-demo class="flex w-full justify-center" />
        }
      }
      @case ('textarea') {
        @defer (on immediate; hydrate on immediate) {
          <app-textarea-demo class="flex w-full justify-center" />
        }
      }
      @case ('checkbox') {
        @defer (on immediate; hydrate on immediate) {
          <app-checkbox-demo class="flex w-full justify-center" />
        }
      }
      @case ('radio-group') {
        @defer (on immediate; hydrate on immediate) {
          <app-radio-group-demo class="flex w-full justify-center" />
        }
      }
      @case ('switch') {
        @defer (on immediate; hydrate on immediate) {
          <app-switch-demo class="flex w-full justify-center" />
        }
      }
      @case ('select') {
        @defer (on immediate; hydrate on immediate) {
          <app-select-demo class="flex w-full justify-center" />
        }
      }
      @case ('slider') {
        @defer (on immediate; hydrate on immediate) {
          <app-slider-demo class="flex w-full justify-center" />
        }
      }
      @case ('segmented') {
        @defer (on immediate; hydrate on immediate) {
          <app-segmented-demo class="flex w-full justify-center" />
        }
      }
      @case ('calendar') {
        @defer (on immediate; hydrate on immediate) {
          <app-calendar-demo class="flex w-full justify-center" />
        }
      }
      @case ('date-picker') {
        @defer (on immediate; hydrate on immediate) {
          <app-date-picker-demo class="flex w-full justify-center" />
        }
      }
      @case ('alert-dialog') {
        @defer (on immediate; hydrate on immediate) {
          <app-alert-dialog-demo class="flex w-full justify-center" />
        }
      }
      @case ('dialog') {
        @defer (on immediate; hydrate on immediate) {
          <app-dialog-demo class="flex w-full justify-center" />
        }
      }
      @case ('sheet') {
        @defer (on immediate; hydrate on immediate) {
          <app-sheet-demo class="flex w-full justify-center" />
        }
      }
      @case ('popover') {
        @defer (on immediate; hydrate on immediate) {
          <app-popover-demo class="flex w-full justify-center" />
        }
      }
      @case ('tooltip') {
        @defer (on immediate; hydrate on immediate) {
          <app-tooltip-demo class="flex w-full justify-center" />
        }
      }
      @case ('sonner') {
        @defer (on immediate; hydrate on immediate) {
          <app-sonner-demo class="flex w-full justify-center" />
        }
      }
      @case ('tabs') {
        @defer (on immediate; hydrate on immediate) {
          <app-tabs-demo class="flex w-full justify-center" />
        }
      }
      @case ('card') {
        @defer (on immediate; hydrate on immediate) {
          <app-card-demo class="flex w-full justify-center" />
        }
      }
      @case ('table') {
        @defer (on immediate; hydrate on immediate) {
          <app-table-demo class="flex w-full justify-center" />
        }
      }
      @case ('alert') {
        @defer (on immediate; hydrate on immediate) {
          <app-alert-demo class="flex w-full justify-center" />
        }
      }
      @case ('badge') {
        @defer (on immediate; hydrate on immediate) {
          <app-badge-demo class="flex w-full justify-center" />
        }
      }
      @case ('avatar') {
        @defer (on immediate; hydrate on immediate) {
          <app-avatar-demo class="flex w-full justify-center" />
        }
      }
      @case ('count-up') {
        @defer (on immediate; hydrate on immediate) {
          <app-count-up-demo class="flex w-full justify-center" />
        }
      }
      @case ('metric-delta') {
        @defer (on immediate; hydrate on immediate) {
          <app-metric-delta-demo class="flex w-full justify-center" />
        }
      }
      @case ('sparkline') {
        @defer (on immediate; hydrate on immediate) {
          <app-sparkline-demo class="flex w-full justify-center" />
        }
      }
      @case ('progress') {
        @defer (on immediate; hydrate on immediate) {
          <app-progress-demo class="flex w-full justify-center" />
        }
      }
      @case ('separator') {
        @defer (on immediate; hydrate on immediate) {
          <app-separator-demo class="flex w-full justify-center" />
        }
      }
      @case ('collapsible') {
        @defer (on immediate; hydrate on immediate) {
          <app-collapsible-demo class="flex w-full justify-center" />
        }
      }
      @case ('skeleton') {
        @defer (on immediate; hydrate on immediate) {
          <app-skeleton-demo class="flex w-full justify-center" />
        }
      }
    }
  `,
})
export class ComponentPreview {
  /** Registry name of the component. */
  readonly name = input.required<string>();
}
