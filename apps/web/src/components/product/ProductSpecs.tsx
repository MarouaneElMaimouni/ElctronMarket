import { useTranslation } from 'react-i18next';
import { Table, TableBody, TableCell, TableRow } from '@electron-marketplace/ui';

interface ProductSpecsProps {
  specifications: Record<string, string>[];
}

export function ProductSpecs({ specifications }: ProductSpecsProps) {
  const { t } = useTranslation();

  if (!specifications?.length) {
    return <p className="text-sm text-muted-foreground">Aucune spécification disponible.</p>;
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableBody>
          {specifications.map((spec, index) =>
            Object.entries(spec).map(([key, value]) => (
              <TableRow key={`${index}-${key}`}>
                <TableCell className="font-medium capitalize w-1/3 bg-muted/50">{key}</TableCell>
                <TableCell>{value}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
