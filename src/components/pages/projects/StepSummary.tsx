import { Typography, Button, Descriptions, Tag, Divider } from 'antd';
import { motion } from 'framer-motion';
import type { ProjectFormData } from '@hooks/useProjectWizard';
import { useTheme } from '@contexts/ThemeContext';
import { CloudUploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface StepSummaryProps {
  formData: Partial<ProjectFormData>;
  onPrev: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export default function StepSummary({ formData, onPrev, onSubmit, isSubmitting }: StepSummaryProps) {
  const { isDark } = useTheme();

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <Title level={4} className="mb-6 text-center">Verify Project Details</Title>

      <div
        className="max-w-4xl mx-auto rounded-2xl p-6 sm:p-8"
        style={{
          background: isDark ? 'rgba(255,255,255,0.02)' : '#ffffff',
          border: `1px solid ${isDark ? '#303030' : '#f0f0f0'}`,
        }}
      >
        <Descriptions title="Core Identification" column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }} layout="vertical">
          <Descriptions.Item label="Project Name"><Text strong>{formData.title}</Text></Descriptions.Item>
          <Descriptions.Item label="Project ID"><Text copyable>{formData.projectId}</Text></Descriptions.Item>
          <Descriptions.Item label="Domain">
            <Tag color={formData.domain === 'engineering' ? 'blue' : 'purple'} className="capitalize">{formData.domain} R&D</Tag>
          </Descriptions.Item>
        </Descriptions>

        <Divider style={{ margin: '16px 0' }} />

        <Descriptions title="Stakeholders" column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }} layout="vertical">
          <Descriptions.Item label="Lead Engineer">{formData.engineer}</Descriptions.Item>
          <Descriptions.Item label="Department">{formData.department}</Descriptions.Item>
          <Descriptions.Item label="Client / Organization">{formData.client} ({formData.organization})</Descriptions.Item>
        </Descriptions>

        <Divider style={{ margin: '16px 0' }} />

        <Descriptions title="Timeline & Priority" column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }} layout="vertical">
          <Descriptions.Item label="Priority">
            <Tag color={formData.priority === 'critical' ? 'red' : formData.priority === 'high' ? 'orange' : 'blue'} className="capitalize">
              {formData.priority}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Start Date">{dayjs(formData.startDate).format('MMM DD, YYYY')}</Descriptions.Item>
          <Descriptions.Item label="Expected End Date">{dayjs(formData.expectedEndDate).format('MMM DD, YYYY')}</Descriptions.Item>
        </Descriptions>

        <Divider style={{ margin: '16px 0' }} />

        <div>
          <Text type="secondary" className="block mb-2">Description</Text>
          <Text>{formData.description}</Text>
        </div>

        {formData.imagePreview && (
          <>
            <Divider style={{ margin: '16px 0' }} />
            <div>
              <Text type="secondary" className="block mb-2">Attached Material</Text>
              <div className="w-32 h-32 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 relative">
                <img src={formData.imagePreview} alt="Specimen" className="w-full h-full object-cover" />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex justify-between mt-8 max-w-4xl mx-auto">
        <Button size="large" onClick={onPrev} disabled={isSubmitting}>Edit Details</Button>
        <Button
          type="primary"
          size="large"
          icon={<CloudUploadOutlined />}
          loading={isSubmitting}
          onClick={onSubmit}
        >
          Initialize AI Project Workspace
        </Button>
      </div>
    </motion.div >
  );
}
