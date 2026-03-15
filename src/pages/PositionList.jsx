import React, { useState, useEffect, useCallback } from 'react';
import {
  Table, Tag, Button, Drawer, Form, Input, Select,
  Space, Typography, message, Divider,
} from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../api';

const { Text, Title } = Typography;
const { TextArea } = Input;

function PositionList() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/teacher-positions');
      setPositions(res.data.data);
    } catch (err) {
      message.error('Không thể tải danh sách vị trí công tác!');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      await api.post('/teacher-positions', {
        name: values.name,
        code: values.code,
        des: values.des,
        isActive: values.isActive === 'active',
      });

      message.success('Tạo vị trí công tác thành công!');
      setDrawerOpen(false);
      form.resetFields();
      fetchPositions();
    } catch (err) {
      if (err.response?.data?.message) {
        message.error(err.response.data.message);
      } else if (err.errorFields) {
        // form validation
      } else {
        message.error('Có lỗi xảy ra!');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'STT',
      key: 'stt',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã',
      dataIndex: 'code',
      key: 'code',
      width: 100,
    },
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: 'Trạng thái',
      key: 'isActive',
      width: 120,
      render: (_, record) => (
        <Tag color={record.isActive ? 'green' : 'red'}>
          {record.isActive ? 'Hoạt động' : 'Ngừng'}
        </Tag>
      ),
    },
    {
      title: 'Mô tả',
      dataIndex: 'des',
      key: 'des',
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ color: '#e0e0e0', margin: 0 }}>Danh sách Vị trí công tác</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchPositions}>
            Làm mới
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}
            style={{ backgroundColor: '#7265e6', borderColor: '#7265e6' }}>
            Tạo mới
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={positions}
        rowKey="_id"
        loading={loading}
        pagination={false}
        scroll={{ x: 700 }}
      />

      {/* Drawer tạo vị trí công tác mới */}
      <Drawer
        title="Vị trí công tác"
        placement="right"
        width={450}
        onClose={() => { setDrawerOpen(false); form.resetFields(); }}
        open={drawerOpen}
        extra={
          <Button type="primary" onClick={handleSubmit} loading={submitting}
            style={{ backgroundColor: '#7265e6', borderColor: '#7265e6' }}>
            💾 Lưu
          </Button>
        }
      >
        <Form form={form} layout="vertical" initialValues={{ isActive: 'active' }}>
          <Form.Item name="code" label="Mã" rules={[{ required: true, message: 'Nhập mã vị trí!' }]}>
            <Input placeholder="Nhập mã vị trí" />
          </Form.Item>
          <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Nhập tên vị trí!' }]}>
            <Input placeholder="Nhập tên vị trí" />
          </Form.Item>
          <Form.Item name="des" label="Mô tả" rules={[{ required: true, message: 'Nhập mô tả!' }]}>
            <TextArea rows={3} placeholder="Nhập mô tả vị trí" />
          </Form.Item>
          <Form.Item name="isActive" label="Trạng thái">
            <Select>
              <Select.Option value="active">Hoạt động</Select.Option>
              <Select.Option value="inactive">Ngừng</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

export default PositionList;
