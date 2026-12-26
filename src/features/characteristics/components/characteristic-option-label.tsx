import { ColorLabelRow } from "@/shared/components/color-label-row/color-label-row";

type CharacteristicOptionLabelProps = {
  label: string;
  /** Color from the server; without it only the name is shown. */
  hex?: string | null;
};

export const CharacteristicOptionLabel = ({
  label,
  hex,
}: CharacteristicOptionLabelProps) =>
  hex ? <ColorLabelRow color={hex} name={label} swatchSize={12} /> : label;
