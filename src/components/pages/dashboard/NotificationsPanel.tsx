// ============================================
// Notifications Panel Component — Industrial Audit Stream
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
            case 'success': return <CheckCircleOutlined style={{ color: '#10b981', fontSize: 13 }} />;
            case 'info': return <InfoCircleOutlined style={{ color: '#2563eb', fontSize: 13 }} />;
            case 'warning': return <WarningOutlined style={{ color: '#f59e0b', fontSize: 13 }} />;
            case 'error': return <CloseCircleOutlined style={{ color: '#ef4444', fontSize: 13 }} />;
            default: return <InfoCircleOutlined style={{ fontSize: 13 }} />;
        }
    };

    const getBgColor = (type: string) => {
        if (isDark) {
            switch (type) {
                case 'success': return 'rgba(16, 185, 129, 0.12)';
                case 'info': return 'rgba(37, 99, 235, 0.12)';
                case 'warning': return 'rgba(245, 158, 11, 0.12)';
                case 'error': return 'rgba(239, 68, 68, 0.12)';
                default: return 'rgba(255, 255, 255, 0.05)';
            }
        } else {
            switch (type) {
                case 'success': return '#ecfdf5';
                case 'info': return '#eff6ff';
                case 'warning': return '#fffbeb';
                case 'error': return '#fef2f2';
                default: return '#f8fafc';
            }
        }
    };

    return (
        <Card
            bordered={false}
            style={{
                borderRadius: 8,
                background: isDark ? '#0F1726' : '#ffffff',
                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
            }}
            styles={{ body: { padding: '18px' } }}
        >
            <div className="mb-3 flex justify-between items-center">
                <div>
                    <Title level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                        System Activity Stream
                    </Title>
                    <Text type="secondary" className="text-xs">
                        Audit events and inspection milestones
                    </Text>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                    {mockNotifications.filter(n => !n.read).length} UNREAD
                </span>
            </div>

            <List
                itemLayout="horizontal"
                dataSource={mockNotifications.slice(0, 4)}
                renderItem={(item) => (
                    <List.Item className="border-b border-slate-100 dark:border-slate-800/80 px-1 py-2.5 transition-colors">
                        <List.Item.Meta
                            avatar={
                                <Avatar
                                    size="small"
                                    icon={getIcon(item.type)}
                                    style={{ background: getBgColor(item.type), marginTop: 2 }}
                                />
                            }
                            title={
                                <div className="flex justify-between items-center w-full">
                                    <span className={`text-xs ${!item.read ? 'font-semibold text-slate-900 dark:text-slate-100' : 'font-medium text-slate-600 dark:text-slate-400'}`}>
                                        {item.title}
                                    </span>
                                    {!item.read && <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
                                </div>
                            }
                            description={
                                <div className="flex flex-col mt-0.5">
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{item.message}</span>
                                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                                    </span>
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
        </Card>
    );
}

