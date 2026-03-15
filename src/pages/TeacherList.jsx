import React, { useState, useEffect, useCallback } from 'react';
import {
  Table, Tag, Button, Drawer, Form, Input, DatePicker, Select,
  Space, Avatar, Typography, message, InputNumber, Switch, Divider,
} from 'antd';
import {
  PlusOutlined, ReloadOutlined, UserOutlined, DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';

const { Text, Title } = Typography;
const { Option } = Select;

const degreeTypeOptions = [
  { value: 'Bachelor', label: 'Cử nhân' },
  { value: 'Master', label: 'Thạc sĩ' },
  { value: 'Doctorate', label: 'Tiến sĩ' },
  { value: 'Associate', label: 'Cao đẳng' },
];

function TeacherList() {
  const [teachers, setTeachers] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [degrees, setDegrees] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchTeachers = useCallback(async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await api.get('/teachers', { params: { page, limit } });
      setTeachers(res.data.data);
      setPagination({
        current: res.data.pagination.page,
        pageSize: res.data.pagination.limit,
        total: res.data.pagination.total,
      });
    } catch (err) {
      message.error('Không thể tải danh sách giáo viên!');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPositions = useCallback(async () => {
    try {
      const res = await api.get('/teacher-positions');
      setPositions(res.data.data);
    } catch (err) {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
    fetchPositions();
  }, [fetchTeachers, fetchPositions]);

  const handleTableChange = (pag) => {
    fetchTeachers(pag.current, pag.pageSize);
  };

  const addDegree = () => {
    setDegrees([...degrees, { type: 'Bachelor', school: '', major: '', year: 2020, isGraduated: false }]);
  };

  const removeDegree = (index) => {
    setDegrees(degrees.filter((_, i) => i !== index));
  };

  const updateDegree = (index, field, value) => {
    const newDegrees = [...degrees];
    newDegrees[index] = { ...newDegrees[index], [field]: value };
    setDegrees(newDegrees);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const payload = {
        name: values.name,
        email: values.email,
        phoneNumber: values.phoneNumber,
        address: values.address,
        identity: values.identity,
        dob: values.dob ? values.dob.toISOString() : undefined,
        startDate: values.startDate ? values.startDate.toISOString() : undefined,
        teacherPositionsId: values.teacherPositionsId || [],
        degrees: degrees,
        isActive: true,
      };

      await api.post('/teachers', payload);
      message.success('Tạo giáo viên thành công!');
      setDrawerOpen(false);
      form.resetFields();
      setDegrees([]);
      fetchTeachers();
    } catch (err) {
      if (err.response?.data?.message) {
        message.error(err.response.data.message);
      } else if (err.errorFields) {
        // form validation error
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
      render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    {
      title: 'Giáo viên',
      key: 'teacher',
      width: 250,
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#7265e6' }} />
          <div>
            <Text strong style={{ display: 'block', color: '#e0e0e0' }}>{record.userId?.name || '—'}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{record.userId?.email || ''}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>{record.code}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Trình độ',
      key: 'degree',
      width: 200,
      render: (_, record) => {
        const deg = record.degrees?.[0];
        if (!deg) return '—';
        const typeLabel = degreeTypeOptions.find(d => d.value === deg.type)?.label || deg.type;
        return (
          <div>
            <Text style={{ color: '#e0e0e0' }}>Bậc: {typeLabel}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>Chuyên ngành: {deg.major}</Text>
          </div>
        );
      },
    },
    {
      title: 'Tên trường',
      key: 'school',
      width: 150,
      render: (_, record) => record.degrees?.[0]?.school || '—',
    },
    {
      title: 'VT Công tác',
      key: 'positions',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          {record.teacherPositionsId?.map((pos) => (
            <Text key={pos._id} style={{ color: '#e0e0e0', fontSize: 12 }}>{pos.name}</Text>
          )) || '—'}
        </Space>
      ),
    },
    {
      title: 'Địa chỉ',
      key: 'address',
      width: 150,
      render: (_, record) => record.userId?.address || '—',
    },
    {
      title: 'Trạng thái',
      key: 'isActive',
      width: 110,
      render: (_, record) => (
        <Tag color={record.isActive ? 'green' : 'red'}>
          {record.isActive ? 'Hoạt động' : 'Ngừng'}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 100,
      render: () => (
        <Button type="link" style={{ color: '#7265e6' }}>Chi tiết</Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ color: '#e0e0e0', margin: 0 }}>Danh sách Giáo viên</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => fetchTeachers(pagination.current, pagination.pageSize)}>
            Tải lại
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}
            style={{ backgroundColor: '#7265e6', borderColor: '#7265e6' }}>
            Tạo mới
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={teachers}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} bản ghi`,
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20'],
        }}
        onChange={handleTableChange}
        scroll={{ x: 1100 }}
        style={{ background: '#1e1e2d' }}
      />

      {/* Drawer tạo giáo viên mới */}
      <Drawer
        title="Tạo thông tin giáo viên"
        placement="right"
        width={620}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setDegrees([]); }}
        open={drawerOpen}
        extra={
          <Button type="primary" onClick={handleSubmit} loading={submitting}
            style={{ backgroundColor: '#7265e6', borderColor: '#7265e6' }}>
            💾 Lưu
          </Button>
        }
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Avatar size={80} icon={<UserOutlined />} style={{ backgroundColor: '#7265e6' }} />
          <div style={{ marginTop: 8 }}>
            <Button size="small">Chọn ảnh</Button>
          </div>
        </div>

        <Divider orientation="left">Thông tin cá nhân</Divider>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="Họ và tên" rules={[{ required: true, message: 'Nhập họ tên!' }]}>
              <Input placeholder="Nhập họ và tên" />
            </Form.Item>
            <Form.Item name="dob" label="Ngày sinh">
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="Chọn ngày sinh" />
            </Form.Item>
            <Form.Item name="phoneNumber" label="Số điện thoại">
              <Input placeholder="Nhập số điện thoại" />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}>
              <Input placeholder="yourname@edu.vn" />
            </Form.Item>
            <Form.Item name="identity" label="Số CCCD">
              <Input placeholder="Nhập số CCCD" />
            </Form.Item>
            <Form.Item name="address" label="Địa chỉ">
              <Input placeholder="Nhập địa chỉ" />
            </Form.Item>
          </div>

          <Divider orientation="left">Thông tin công tác</Divider>
          <Form.Item name="teacherPositionsId" label="Vị trí công tác">
            <Select mode="multiple" placeholder="Chọn vị trí công tác" allowClear>
              {positions.map(pos => (
                <Option key={pos._id} value={pos._id}>{pos.name} ({pos.code})</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="startDate" label="Ngày bắt đầu">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="Chọn ngày bắt đầu" />
          </Form.Item>
        </Form>

        <Divider orientation="left">Học vị</Divider>
        <Button type="dashed" icon={<PlusOutlined />} onClick={addDegree} style={{ marginBottom: 16 }} block>
          Thêm học vị
        </Button>

        <Table
          dataSource={degrees}
          rowKey={(_, index) => index}
          pagination={false}
          size="small"
          columns={[
            {
              title: 'Bậc',
              key: 'type',
              width: 120,
              render: (_, record, index) => (
                <Select size="small" value={record.type} onChange={v => updateDegree(index, 'type', v)} style={{ width: '100%' }}>
                  {degreeTypeOptions.map(opt => (
                    <Option key={opt.value} value={opt.value}>{opt.label}</Option>
                  ))}
                </Select>
              ),
            },
            {
              title: 'Trường',
              key: 'school',
              render: (_, record, index) => (
                <Input size="small" value={record.school} onChange={e => updateDegree(index, 'school', e.target.value)} />
              ),
            },
            {
              title: 'Chuyên ngành',
              key: 'major',
              render: (_, record, index) => (
                <Input size="small" value={record.major} onChange={e => updateDegree(index, 'major', e.target.value)} />
              ),
            },
            {
              title: 'Trạng thái',
              key: 'isGraduated',
              width: 80,
              render: (_, record, index) => (
                <Switch size="small" checked={record.isGraduated} onChange={v => updateDegree(index, 'isGraduated', v)} />
              ),
            },
            {
              title: 'Tốt nghiệp',
              key: 'year',
              width: 80,
              render: (_, record, index) => (
                <InputNumber size="small" value={record.year} onChange={v => updateDegree(index, 'year', v)} style={{ width: '100%' }} />
              ),
            },
            {
              title: '',
              key: 'action',
              width: 40,
              render: (_, __, index) => (
                <Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={() => removeDegree(index)} />
              ),
            },
          ]}
        />
      </Drawer>
    </div>
  );
}

export default TeacherList;
