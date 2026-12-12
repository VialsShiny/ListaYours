"use client";

import { Field } from "@/components/ui/field";
import { ImageBackgroundTool } from "@/components/dashboard/ImageBackgroundTool";
import { ImageChoice } from "@/components/dashboard/ImageChoice";
import { PriceRefreshButton } from "@/components/dashboard/PriceRefreshButton";
import { voice } from "@/content/voice";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import type { GiftFormValues } from "@/lib/gift-form";
import { safeHttpUrl } from "@/lib/safe-url";
import type { Category } from "@/lib/types";

type GiftFormFieldsProps = {
  values: GiftFormValues;
  categories: Category[];
  imageCandidates?: string[];
  onChange: (values: GiftFormValues) => void;
};

export function GiftFormFields({
  values,
  categories,
  imageCandidates = [],
  onChange,
}: GiftFormFieldsProps) {
  const f = voice.dashboard.gifts.fields;
  const preview = safeHttpUrl(values.image_url);
  function set<K extends keyof GiftFormValues>(key: K, value: GiftFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  return (
    <>
      <Field id="gift-name" label={f.name} required>
        {(describedBy) => (
          <Input
            id="gift-name"
            required
            maxLength={200}
            value={values.name}
            onChange={(event) => set("name", event.target.value)}
            aria-describedby={describedBy}
          />
        )}
      </Field>
      <Field
        id="gift-description"
        label={f.description}
        hint={voice.dashboard.gifts.descriptionHint}
      >
        {(describedBy) => (
          <Textarea
            id="gift-description"
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
            aria-describedby={describedBy}
          />
        )}
      </Field>
      <Field id="gift-image" label={f.image}>
        {(describedBy) => (
          <Input
            id="gift-image"
            type="url"
            inputMode="url"
            placeholder="https://…"
            value={values.image_url}
            onChange={(event) => set("image_url", event.target.value)}
            aria-describedby={describedBy}
          />
        )}
      </Field>
      <ImageChoice
        candidates={imageCandidates}
        value={values.image_url}
        onChange={(url) => set("image_url", url)}
      />
      {preview ? (
        <div className="checkerboard flex justify-center self-start rounded-[12px] p-2">
          <img src={preview} alt={f.imagePreview} className="max-h-40 max-w-full" />
        </div>
      ) : null}
      <ImageBackgroundTool
        imageUrl={values.image_url}
        onImageSaved={(url) => set("image_url", url)}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="gift-price" label={f.price}>
          {(describedBy) => (
            <Input
              id="gift-price"
              inputMode="decimal"
              placeholder={f.pricePlaceholder}
              value={values.price}
              onChange={(event) => set("price", event.target.value)}
              aria-describedby={describedBy}
            />
          )}
        </Field>
        <Field id="gift-old-price" label={f.oldPrice}>
          {(describedBy) => (
            <Input
              id="gift-old-price"
              inputMode="decimal"
              placeholder={f.oldPricePlaceholder}
              value={values.old_price}
              onChange={(event) => set("old_price", event.target.value)}
              aria-describedby={describedBy}
            />
          )}
        </Field>
        <Field id="gift-currency" label={f.currency} hint={f.currencyHint}>
          {(describedBy) => (
            <Input
              id="gift-currency"
              maxLength={3}
              pattern="[A-Za-z]{3}"
              value={values.currency}
              onChange={(event) => set("currency", event.target.value.toUpperCase())}
              aria-describedby={describedBy}
              className="uppercase"
            />
          )}
        </Field>
      </div>
      <PriceRefreshButton
        purchaseUrl={values.purchase_url}
        current={values}
        onFill={(patch) => onChange({ ...values, ...patch, old_price: patch.old_price ?? "" })}
      />
      <Toggle
        id="gift-approximate"
        size="sm"
        label={voice.dashboard.gifts.approximate}
        hint={voice.dashboard.gifts.approximateHint}
        checked={values.is_price_approximate}
        onChange={(checked) => set("is_price_approximate", checked)}
      />
      <Field id="gift-url" label={f.url}>
        {(describedBy) => (
          <Input
            id="gift-url"
            type="url"
            inputMode="url"
            placeholder="https://…"
            value={values.purchase_url}
            onChange={(event) => set("purchase_url", event.target.value)}
            aria-describedby={describedBy}
          />
        )}
      </Field>
      <Field id="gift-category" label={f.category}>
        {(describedBy) => (
          <Select
            id="gift-category"
            value={values.category_id}
            onChange={(event) => set("category_id", event.target.value)}
            aria-describedby={describedBy}
          >
            <option value="">{f.noCategory}</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Toggle
        id="gift-visible"
        label={voice.dashboard.gifts.visible}
        hint={voice.dashboard.gifts.visibleHint}
        checked={values.is_visible}
        onChange={(checked) => set("is_visible", checked)}
      />
    </>
  );
}
