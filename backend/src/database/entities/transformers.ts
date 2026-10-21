import { ValueTransformer } from 'typeorm';

export const decimalTransformer: ValueTransformer = {
  to: (valor?: number | string | null) => valor,
  from: (valor?: string | number | null) => {
    if (valor === null || valor === undefined) {
      return valor;
    }

    return Number(valor);
  },
};
