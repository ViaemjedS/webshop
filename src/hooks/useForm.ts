import { useState, useCallback } from 'react';
import type { ValidationRules } from '../types/forms';

export interface UseFormOptions<T> {
  initialValues: T;
  validationRules?: ValidationRules<T>;
  onSubmit?: (values: T) => void | Promise<void>;
}

export interface UseFormReturn<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
  setValue: (name: keyof T, value: T[keyof T]) => void;
  setError: (name: keyof T, error: string) => void;
  setTouched: (name: keyof T, touched: boolean) => void;
  validateField: (name: keyof T, value: T[keyof T]) => string | undefined;
  validateForm: () => boolean;
  handleSubmit: (e?: React.FormEvent) => Promise<void>;
  reset: () => void;
  setValues: (values: Partial<T>) => void;
}

/**
 * 自定义表单 Hook
 * 提供表单状态管理、验证和提交功能
 */
export function useForm<T extends Record<string, any>>({
  initialValues,
  validationRules = {},
  onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouchedState] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 计算是否有变化
  const isDirty = Object.keys(values).some(
    key => values[key] !== initialValues[key]
  );

  // 计算是否有效
  const isValid = Object.keys(errors).length === 0;

  /**
   * 验证单个字段
   */
  const validateField = useCallback((name: keyof T, value: T[keyof T]): string | undefined => {
    const rules = validationRules[name];
    if (!rules) return undefined;

    for (const rule of rules) {
      // 必填验证
      if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
        return rule.message || `${String(name)}不能为空`;
      }

      // 如果值为空且不是必填，跳过其他验证
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        continue;
      }

      // 最小长度验证
      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        return rule.message || `${String(name)}至少需要${rule.minLength}个字符`;
      }

      // 最大长度验证
      if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
        return rule.message || `${String(name)}不能超过${rule.maxLength}个字符`;
      }

      // 最小值验证
      if (rule.min !== undefined && typeof value === 'number' && value < rule.min) {
        return rule.message || `${String(name)}不能小于${rule.min}`;
      }

      // 最大值验证
      if (rule.max !== undefined && typeof value === 'number' && value > rule.max) {
        return rule.message || `${String(name)}不能大于${rule.max}`;
      }

      // 正则表达式验证
      if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
        return rule.message || `${String(name)}格式不正确`;
      }

      // 自定义验证
      if (rule.custom) {
        const customError = rule.custom(value, values);
        if (customError) {
          return customError;
        }
      }
    }

    return undefined;
  }, [validationRules, values]);

  /**
   * 验证整个表单
   */
  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof T, string>> = {};
    let hasErrors = false;

    Object.keys(values).forEach(key => {
      const error = validateField(key as keyof T, values[key]);
      if (error) {
        newErrors[key as keyof T] = error;
        hasErrors = true;
      }
    });

    setErrors(newErrors);
    return !hasErrors;
  }, [values, validateField]);

  /**
   * 设置单个字段值
   */
  const setValue = useCallback((name: keyof T, value: T[keyof T]) => {
    setValuesState(prev => ({ ...prev, [name]: value }));
    
    // 如果字段已经被触摸过，立即验证
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({
        ...prev,
        [name]: error,
      }));
    }
  }, [touched, validateField]);

  /**
   * 设置多个字段值
   */
  const setValues = useCallback((newValues: Partial<T>) => {
    setValuesState(prev => ({ ...prev, ...newValues }));
  }, []);

  /**
   * 设置字段错误
   */
  const setError = useCallback((name: keyof T, error: string) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  /**
   * 设置字段触摸状态
   */
  const setTouched = useCallback((name: keyof T, touchedValue: boolean) => {
    setTouchedState(prev => ({ ...prev, [name]: touchedValue }));
    
    // 如果设置为已触摸，立即验证该字段
    if (touchedValue) {
      const error = validateField(name, values[name]);
      setErrors(prev => ({
        ...prev,
        [name]: error,
      }));
    }
  }, [values, validateField]);

  /**
   * 处理表单提交
   */
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    // 标记所有字段为已触摸
    const allTouched = Object.keys(values).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as Partial<Record<keyof T, boolean>>);
    setTouchedState(allTouched);

    // 验证表单
    if (!validateForm()) {
      return;
    }

    if (!onSubmit) {
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(values);
    } catch (error) {
      console.error('表单提交失败:', error);
      // 可以在这里设置全局错误或者让调用者处理
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validateForm, onSubmit]);

  /**
   * 重置表单
   */
  const reset = useCallback(() => {
    setValuesState(initialValues);
    setErrors({});
    setTouchedState({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    isDirty,
    setValue,
    setError,
    setTouched,
    validateField,
    validateForm,
    handleSubmit,
    reset,
    setValues,
  };
}

export default useForm;