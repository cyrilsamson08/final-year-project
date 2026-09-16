// ============================================
// Notifications Panel Component
// ============================================
import { Card, Typography, List, Badge, Avatar } from 'antd';
import { useTheme } from '@contexts/ThemeContext';
import { mockNotifications } from '@utils/mockData';
import {
    CheckCircleOutlined,
    InfoCircleOutlined,
    WarningOutlined,
    CloseCircleOutlined,
} from '@ant-design/icons';
import { formatDistanceToNow } from 'date-fns';

const { Title, Text } = Typography;

export default function NotificationsPanel() {
    const { isDark } = useTheme();

    const getIcon = (type: string) => {
        switch (type) {
            case 'success': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
            case 'info': return <InfoCircleOutlined style={{ color: '#1677ff' }} />;
            case 'warning': return <WarningOutlined style={{ color: '#faad14' }} />;
            case 'error': return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
            default: return <InfoCircleOutlined />;
        }
    };

    const getBgColor = (type: string) => {
        if (isDark) {
            switch (type) {
                case 'success': return 'rgba(82, 196, 26, 0.15)';
                case 'info': return 'rgba(22, 119, 255, 0.15)';
                case 'warning': return 'rgba(250, 173, 20, 0.15)';
                case 'error': return 'rgba(255, 77, 79, 0.15)';
                default: return 'rgba(255, 255, 255, 0.05)';
            }
        } else {
            switch (type) {
                case 'success': return '#f6ffed';
                case 'info': return '#e6f4ff';
                case 'warning': return '#fffbe6';
                case 'error': return '#fff2f0';
                default: return '#f5f5f5';
            }
        }
    };

    return (
        <Card
            bordered={false}
            style={{
                borderRadius: 16,
                background: isDark ? '#1f1f1f' : '#ffffff',
                boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                height: '100%',
            }}
            bodyStyle={{ padding: '24px 0' }}
        >
            <div className="px-6 mb-4 flex justify-between items-center">
                <Title level={4} style={{ margin: 0, fontSize: 16 }}>
                    Notifications
                </Title>
                <Badge count={mockNotifications.filter(n => !n.read).length} />
            </div>

            <List
                className="px-4"
                itemLayout="horizontal"
                dataSource={mockNotifications}
                renderItem={(item) => (
                    <List.Item className="border-b-0 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg px-2 transition-colors cursor-pointer">
                        <List.Item.Meta
                            avatar={
                                <Avatar
                                    icon={getIcon(item.type)}
                                    style={{ background: getBgColor(item.type) }}
                                />
                            }
                            title={
                                <div className="flex justify-between items-center w-full">
                                    <Text strong={!item.read} className={!item.read ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}>
                                        {item.title}
                                    </Text>
                                    {!item.read && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                                </div>
                            }
                            description={
                                <div className="flex flex-col mt-1">
                                    <Text type="secondary" className="text-xs">{item.message}</Text>
                                    <Text type="secondary" className="text-[10px] mt-1 opacity-70">
                                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                                    </Text>
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
        </Card>
    );
}
