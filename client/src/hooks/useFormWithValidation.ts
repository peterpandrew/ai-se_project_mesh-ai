import { useState } from 'react';
import type { ChangeEvent } from 'react';

type FormValues = Record<string, string>;

export default function useFormWithValidation(initialValues: FormValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormValues>({});
  const [isValid, setIsValid] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value, validationMessage, form } = event.currentTarget;

    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: validationMessage,
    }));
    setIsValid(form?.checkValidity() ?? false);
  }

  return { values, errors, handleChange, isValid };
}
