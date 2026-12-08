import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, Input, DatePicker, Select, Button, Typography, Row, Col } from 'antd';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import type { ProjectFormData } from '@hooks/useProjectWizard';
import { useAuthStore } from '@store/authStore';

const { TextArea } = Input;
const { Title } = Typography;

const detailsSchema = z.object({
  title: z.string().min(3, 'Title is required, minimum 3 characters'),
  projectId: z.string(),
  client: z.string().min(2, 'Client name is required'),
  organization: z.string().min(2, 'Organization is required'),
  engineer: z.string().min(2, 'Engineer name is required'),
  department: z.string().min(2, 'Department is required'),
  description: z.string().min(10, 'Please provide a detailed description'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  startDate: z.any().refine(val => val !== null, 'Start date is required'),
  expectedEndDate: z.any().refine(val => val !== null, 'End date is required'),
});

type DetailsFormValues = z.infer<typeof detailsSchema>;

interface StepDetailsProps {
  initialData: Partial<ProjectFormData>;
  onNext: (data: Partial<ProjectFormData>) => void;
}

export default function StepDetails({ initialData, onNext }: StepDetailsProps) {
  const { user } = useAuthStore();

  const generateProjectId = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PRJ-${date}-${random}`;
  };

  const { control, handleSubmit, setValue, formState: { errors } } = useForm<DetailsFormValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      title: initialData.title || '',
      projectId: initialData.projectId || generateProjectId(),
      client: initialData.client || '',
      organization: initialData.organization || '',
      engineer: initialData.engineer || user?.name || '',
      department: initialData.department || '',
      description: initialData.description || '',
      priority: initialData.priority || 'medium',
      startDate: initialData.startDate ? dayjs(initialData.startDate) : dayjs(),
      expectedEndDate: initialData.expectedEndDate ? dayjs(initialData.expectedEndDate) : dayjs().add(30, 'day'),
    }
  });

  const onSubmit = (data: DetailsFormValues) => {
    onNext({
      ...data,
      startDate: data.startDate.toISOString(),
      expectedEndDate: data.expectedEndDate.toISOString()
    });
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <Title level={4} className="mb-6">Project Details</Title>
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>

        <Row gutter={[16, 8]}>
          <Col xs={24} md={12}>
            <Form.Item label="Project Name" validateStatus={errors.title ? 'error' : ''} help={errors.title?.message}>
              <Controller name="title" control={control} render={({ field }) => <Input {...field} placeholder="Enter project name" size="large" />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Project ID (Auto-Generated)">
              <Controller name="projectId" control={control} render={({ field }) => <Input {...field} readOnly disabled size="large" />} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[16, 8]}>
          <Col xs={24} md={12}>
            <Form.Item label="Client Name" validateStatus={errors.client ? 'error' : ''} help={errors.client?.message}>
              <Controller name="client" control={control} render={({ field }) => <Input {...field} placeholder="Client company name" size="large" />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Organization" validateStatus={errors.organization ? 'error' : ''} help={errors.organization?.message}>
              <Controller name="organization" control={control} render={({ field }) => <Input {...field} placeholder="Client organization" size="large" />} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[16, 8]}>
          <Col xs={24} md={12}>
            <Form.Item label="Lead Engineer" validateStatus={errors.engineer ? 'error' : ''} help={errors.engineer?.message}>
              <Controller name="engineer" control={control} render={({ field }) => <Input {...field} size="large" />} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="Department" validateStatus={errors.department ? 'error' : ''} help={errors.department?.message}>
              <Controller name="department" control={control} render={({ field }) => <Input {...field} placeholder="e.g. Mechanical, Textile QC" size="large" />} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Project Description" validateStatus={errors.description ? 'error' : ''} help={errors.description?.message}>
          <Controller name="description" control={control} render={({ field }) => <TextArea {...field} rows={4} placeholder="Describe the scope and objective of this project." />} />
        </Form.Item>

        <Row gutter={[16, 8]}>
          <Col xs={24} sm={12} md={8}>
            <Form.Item label="Priority">
              <Controller name="priority" control={control} render={({ field }) => (
                <Select {...field} size="large" className="w-full">
                  <Select.Option value="low">Low</Select.Option>
                  <Select.Option value="medium">Medium</Select.Option>
                  <Select.Option value="high">High</Select.Option>
                  <Select.Option value="critical">Critical</Select.Option>
                </Select>
              )} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item label="Start Date" validateStatus={errors.startDate ? 'error' : ''} help={errors.startDate?.message?.toString()}>
              <Controller name="startDate" control={control} render={({ field }) => <DatePicker {...field} className="w-full" size="large" />} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Form.Item label="Expected End Date" validateStatus={errors.expectedEndDate ? 'error' : ''} help={errors.expectedEndDate?.message?.toString()}>
              <Controller name="expectedEndDate" control={control} render={({ field }) => <DatePicker {...field} className="w-full" size="large" />} />
            </Form.Item>
          </Col>
        </Row>

        <div className="flex justify-end mt-4">
          <Button type="primary" htmlType="submit" size="large">Next Step</Button>
        </div>
      </Form>
    </motion.div>
  );
}
