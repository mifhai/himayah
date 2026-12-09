/**
 * Form kit HIMAYAH — kontrol input reusable dengan label, hint, dan error.
 *
 *  - Field-level (berlabel): TextField, NumberField, YearField, CurrencyField,
 *    PhoneField, DigitField (NIK/NISN/NSPP angka saja; NPSN huruf besar atau angka),
 *    DateField, SelectField,
 *    RadioField, YesNoField, CheckboxGroupField, TextAreaField, RichTextField,
 *    ComboboxField, MapPickerField
 *  - Kontrol mentah: PhoneInput, DigitInput, CurrencyInput, NumberInput,
 *    DatePicker, RadioGroup, CheckboxGroup, AdornedInput, RichTextEditor,
 *    MapPicker
 *  - Penghitung karakter: CharacterCount. TextField dan TextAreaField memasangnya sendiri lewat
 *    `maxLength`; batasnya dari src/lib/text-limits.ts
 *  - Validasi/normalisasi: lihat src/lib/form-validation.ts
 */
export * from "./fields";
export * from "./inputs";
export * from "./file-upload";
export * from "./photo-upload";
export { CharacterCount } from "@/components/form/character-count";
export { Field, FormErrorText, fieldAria } from "@/components/form/field";
export { FileDropzone } from "@/components/form/file-dropzone";
export { MapPicker, type MapCoordinate } from "@/components/form/map-picker";
export { RichTextEditor } from "@/components/form/rich-text-editor";
export { parseIntOrNull } from "@/lib/form-validation";
export { toOptions } from "@/lib/utils";
