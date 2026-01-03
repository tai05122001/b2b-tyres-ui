import { type  TyreSendHistory, type RealEstateHistory } from '@/types';

export const mockTyreSendHistory: TyreSendHistory[] = [
  {
    id: '1',
    customer_name: 'Nguyễn Văn A',
    customer_email: 'vana@gmail.com',
    customer_whatsapp: '0901234567',
    tyres: [
      { product_name: 'Bridgestone Turanza T005', pattern: 'T005', brand: 'Bridgestone' },
      { product_name: 'Michelin Pilot Sport 4', pattern: 'PS4', brand: 'Michelin' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-15T10:30:00Z',
  },
  {
    id: '2',
    customer_name: 'Trần Thị B',
    customer_email: 'thib@yahoo.com',
    customer_whatsapp: '0912345678',
    tyres: [
      { product_name: 'Continental UltraContact UC6', pattern: 'UC6', brand: 'Continental' }
    ],
    source: 'email',
    sent_at: '2025-12-14T15:45:00Z',
  },
  {
    id: '3',
    customer_name: 'Lê Văn C',
    customer_email: 'vanc@outlook.com',
    customer_whatsapp: '0923456789',
    tyres: [
      { product_name: 'Dunlop SP Sport Maxx 050+', pattern: '050+', brand: 'Dunlop' },
      { product_name: 'Pirelli P Zero', pattern: 'PZ4', brand: 'Pirelli' },
      { product_name: 'Goodyear Eagle F1 Asymmetric 5', pattern: 'F1 ASY5', brand: 'Goodyear' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-14T09:15:00Z',
  },
  {
    id: '4',
    customer_name: 'Phạm Minh D',
    customer_email: 'minhd@gmail.com',
    customer_whatsapp: '0934567890',
    tyres: [
      { product_name: 'Yokohama Advan Fleva V701', pattern: 'V701', brand: 'Yokohama' }
    ],
    source: 'email',
    sent_at: '2025-12-13T16:20:00Z',
  },
  {
    id: '5',
    customer_name: 'Hoàng Anh E',
    customer_email: 'anhe@gmail.com',
    customer_whatsapp: '0945678901',
    tyres: [
      { product_name: 'Hankook Ventus S1 evo3', pattern: 'K127', brand: 'Hankook' },
      { product_name: 'Kumho Ecsta PS71', pattern: 'PS71', brand: 'Kumho' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-13T11:00:00Z',
  },
  {
    id: '6',
    customer_name: 'Ngô Quốc F',
    customer_email: 'quocf@gmail.com',
    customer_whatsapp: '0956789012',
    tyres: [
      { product_name: 'Bridgestone Potenza S001', pattern: 'S001', brand: 'Bridgestone' }
    ],
    source: 'email',
    sent_at: '2025-12-12T14:30:00Z',
  },
  {
    id: '7',
    customer_name: 'Đặng Thu G',
    customer_email: 'thug@gmail.com',
    customer_whatsapp: '0967890123',
    tyres: [
      { product_name: 'Michelin Primacy 4', pattern: 'P4', brand: 'Michelin' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-12T10:10:00Z',
  },
  {
    id: '8',
    customer_name: 'Lý Hải H',
    customer_email: 'haih@gmail.com',
    customer_whatsapp: '0978901234',
    tyres: [
      { product_name: 'Continental SportContact 6', pattern: 'SC6', brand: 'Continental' }
    ],
    source: 'email',
    sent_at: '2025-12-11T17:05:00Z',
  },
  {
    id: '9',
    customer_name: 'Vũ Trọng I',
    customer_email: 'trongi@gmail.com',
    customer_whatsapp: '0989012345',
    tyres: [
      { product_name: 'Pirelli Cinturato P7', pattern: 'P7', brand: 'Pirelli' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-11T13:40:00Z',
  },
  {
    id: '10',
    customer_name: 'Đỗ Mạnh J',
    customer_email: 'manhj@gmail.com',
    customer_whatsapp: '0990123456',
    tyres: [
      { product_name: 'Dunlop Direzza DZ102', pattern: 'DZ102', brand: 'Dunlop' }
    ],
    source: 'email',
    sent_at: '2025-12-10T15:25:00Z',
  },
  {
    id: '11',
    customer_name: 'Bùi Thị K',
    customer_email: 'thik@gmail.com',
    customer_whatsapp: '0902345678',
    tyres: [
      { product_name: 'Goodyear EfficientGrip Performance 2', pattern: 'EGP2', brand: 'Goodyear' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-10T11:50:00Z',
  },
  {
    id: '12',
    customer_name: 'Phan Văn L',
    customer_email: 'vanl@gmail.com',
    customer_whatsapp: '0913456789',
    tyres: [
      { product_name: 'Yokohama BluEarth-GT AE51', pattern: 'AE51', brand: 'Yokohama' }
    ],
    source: 'email',
    sent_at: '2025-12-09T16:15:00Z',
  },
  {
    id: '13',
    customer_name: 'Trịnh Kim M',
    customer_email: 'kimm@gmail.com',
    customer_whatsapp: '0924567890',
    tyres: [
      { product_name: 'Hankook Kinergy Eco 2', pattern: 'K435', brand: 'Hankook' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-09T09:30:00Z',
  },
  {
    id: '14',
    customer_name: 'Mai Xuân N',
    customer_email: 'xuann@gmail.com',
    customer_whatsapp: '0935678901',
    tyres: [
      { product_name: 'Toyo Proxes CR1', pattern: 'CR1', brand: 'Toyo' }
    ],
    source: 'email',
    sent_at: '2025-12-08T14:40:00Z',
  },
  {
    id: '15',
    customer_name: 'Đào Duy O',
    customer_email: 'duyo@gmail.com',
    customer_whatsapp: '0946789012',
    tyres: [
      { product_name: 'Falken Ziex ZE310 Ecorun', pattern: 'ZE310', brand: 'Falken' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-08T10:20:00Z',
  },
  {
    id: '16',
    customer_name: 'Lương Thế P',
    customer_email: 'thep@gmail.com',
    customer_whatsapp: '0957890123',
    tyres: [
      { product_name: 'Nokian Tyres Wetproof', pattern: 'Wetproof', brand: 'Nokian' }
    ],
    source: 'email',
    sent_at: '2025-12-07T15:55:00Z',
  },
  {
    id: '17',
    customer_name: 'Cao Minh Q',
    customer_email: 'minhq@gmail.com',
    customer_whatsapp: '0968901234',
    tyres: [
      { product_name: 'Michelin Energy Saver+', pattern: 'ES+', brand: 'Michelin' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-07T11:10:00Z',
  },
  {
    id: '18',
    customer_name: 'Hà Quang R',
    customer_email: 'quangr@gmail.com',
    customer_whatsapp: '0979012345',
    tyres: [
      { product_name: 'Bridgestone Ecopia EP300', pattern: 'EP300', brand: 'Bridgestone' }
    ],
    source: 'email',
    sent_at: '2025-12-06T14:25:00Z',
  },
  {
    id: '19',
    customer_name: 'Trương Ngọc S',
    customer_email: 'ngocs@gmail.com',
    customer_whatsapp: '0980123456',
    tyres: [
      { product_name: 'Continental PremiumContact 6', pattern: 'PC6', brand: 'Continental' }
    ],
    source: 'whatsapp',
    sent_at: '2025-12-06T10:45:00Z',
  },
  {
    id: '20',
    customer_name: 'Võ Minh T',
    customer_email: 'minht@gmail.com',
    customer_whatsapp: '0991234567',
    tyres: [
      { product_name: 'Pirelli Scorpion Verde', pattern: 'Verde', brand: 'Pirelli' }
    ],
    source: 'email',
    sent_at: '2025-12-05T16:50:00Z',
  }
];

export const mockRealEstateHistory: RealEstateHistory[] = [
  {
    id: '1',
    customer_name: 'Phạm Thành Long',
    customer_email: 'longpt@gmail.com',
    customer_whatsapp: '0901112223',
    documents: ['Brochure Vinhomes Grand Park', 'Bảng giá căn hộ Glory Heights'],
    source: 'whatsapp',
    sent_at: '2025-12-15T11:00:00Z',
  },
  {
    id: '2',
    customer_name: 'Nguyễn Hữu Trí',
    customer_email: 'trinh@yahoo.com',
    customer_whatsapp: '0912223334',
    documents: ['Mặt bằng dự án Masteri Centre Point', 'Chính sách bán hàng tháng 12'],
    source: 'email',
    sent_at: '2025-12-14T16:30:00Z',
  },
  {
    id: '3',
    customer_name: 'Lê Thẩm Dương',
    customer_email: 'duonglt@gmail.com',
    customer_whatsapp: '0923334445',
    documents: ['Pháp lý dự án Eco Central Park', 'Tiến độ thi công tháng 11/2025'],
    source: 'whatsapp',
    sent_at: '2025-12-14T10:15:00Z',
  },
  {
    id: '4',
    customer_name: 'Trần Đăng Khoa',
    customer_email: 'khoatd@gmail.com',
    customer_whatsapp: '0934445556',
    documents: ['Layout căn mẫu 2PN The Beverly', 'Hợp đồng mua bán mẫu'],
    source: 'email',
    sent_at: '2025-12-13T14:45:00Z',
  },
  {
    id: '5',
    customer_name: 'Thái Công',
    customer_email: 'congthai@gmail.com',
    customer_whatsapp: '0945556667',
    documents: ['Danh mục vật liệu bàn giao Penthouse', 'Thiết kế nội thất chuẩn 5 sao'],
    source: 'whatsapp',
    sent_at: '2025-12-13T09:20:00Z',
  },
  {
    id: '6',
    customer_name: 'Đoàn Nguyên Đức',
    customer_email: 'ducdn@gmail.com',
    customer_whatsapp: '0956667778',
    documents: ['Quy hoạch 1/500 dự án HAGL', 'Bản đồ vị trí dự án Gia Lai'],
    source: 'email',
    sent_at: '2025-12-12T15:10:00Z',
  },
  {
    id: '7',
    customer_name: 'Phạm Nhật Vượng',
    customer_email: 'vuongpn@gmail.com',
    customer_whatsapp: '0967778889',
    documents: ['Thông tin mở bán phân khu The Opus One', 'Ưu đãi dành cho cư dân Vin'],
    source: 'whatsapp',
    sent_at: '2025-12-12T10:40:00Z',
  },
  {
    id: '8',
    customer_name: 'Nguyễn Thị Phương Thảo',
    customer_email: 'thaontp@gmail.com',
    customer_whatsapp: '0978889990',
    documents: ['Dự án nghỉ dưỡng Ariyana Đà Nẵng', 'Lợi nhuận cam kết 10 năm'],
    source: 'email',
    sent_at: '2025-12-11T16:55:00Z',
  },
  {
    id: '9',
    customer_name: 'Trần Đình Long',
    customer_email: 'longtd@gmail.com',
    customer_whatsapp: '0989990001',
    documents: ['Khu công nghiệp Hòa Phát Dung Quất', 'Diện tích nhà xưởng cho thuê'],
    source: 'whatsapp',
    sent_at: '2025-12-11T11:25:00Z',
  },
  {
    id: '10',
    customer_name: 'Hồ Hùng Anh',
    customer_email: 'anhhh@gmail.com',
    customer_whatsapp: '0990001112',
    documents: ['Gói vay ưu đãi Techcombank cho dự án Lumiere', 'Thủ tục giải ngân'],
    source: 'email',
    sent_at: '2025-12-10T14:30:00Z',
  },
  {
    id: '11',
    customer_name: 'Nguyễn Đăng Quang',
    customer_email: 'quangnd@gmail.com',
    customer_whatsapp: '0902223334',
    documents: ['Mặt bằng thương mại Shophouse Global City', 'Tiềm năng tăng giá'],
    source: 'whatsapp',
    sent_at: '2025-12-10T10:05:00Z',
  },
  {
    id: '12',
    customer_name: 'Bùi Thành Nhơn',
    customer_email: 'nhonbt@gmail.com',
    customer_whatsapp: '0913334445',
    documents: ['Thông tin tái cấu trúc Novaland', 'Danh sách các dự án đang triển khai'],
    source: 'email',
    sent_at: '2025-12-09T15:40:00Z',
  },
  {
    id: '13',
    customer_name: 'Dương Công Minh',
    customer_email: 'minhdc@gmail.com',
    customer_whatsapp: '0924445556',
    documents: ['Dự án Him Lam Palace Long Biên', 'Tiện ích khu vực sân Golf'],
    source: 'whatsapp',
    sent_at: '2025-12-09T09:50:00Z',
  },
  {
    id: '14',
    customer_name: 'Trần Kim Thành',
    customer_email: 'thanhtk@gmail.com',
    customer_whatsapp: '0935556667',
    documents: ['Khu đô thị Kido Town', 'Vị trí đắc địa mặt tiền'],
    source: 'email',
    sent_at: '2025-12-08T14:15:00Z',
  },
  {
    id: '15',
    customer_name: 'Nguyễn Văn Đạt',
    customer_email: 'datnv@gmail.com',
    customer_whatsapp: '0946667778',
    documents: ['Dự án căn hộ Astral City Thuận An', 'Tiến độ đóng tiền theo giai đoạn'],
    source: 'whatsapp',
    sent_at: '2025-12-08T10:30:00Z',
  },
  {
    id: '16',
    customer_name: 'Nguyễn Xuân Quang',
    customer_email: 'quangnx@gmail.com',
    customer_whatsapp: '0957778889',
    documents: ['Nam Long Group - Dự án Waterpoint Bến Lức', 'Hệ sinh thái tiện ích sông nước'],
    source: 'email',
    sent_at: '2025-12-07T16:20:00Z',
  },
  {
    id: '17',
    customer_name: 'Đặng Thành Tâm',
    customer_email: 'tamdt@gmail.com',
    customer_whatsapp: '0968889990',
    documents: ['Khu công nghiệp Kinh Bắc', 'Ưu đãi thuế cho doanh nghiệp FDI'],
    source: 'whatsapp',
    sent_at: '2025-12-07T11:45:00Z',
  },
  {
    id: '18',
    customer_name: 'Nguyễn Cao Trí',
    customer_email: 'trinc@gmail.com',
    customer_whatsapp: '0979990001',
    documents: ['Dự án giáo dục liên cấp Van Lang', 'Cơ sở hạ tầng hiện đại'],
    source: 'email',
    sent_at: '2025-12-06T15:05:00Z',
  },
  {
    id: '19',
    customer_name: 'Trương Mỹ Lan',
    customer_email: 'lantm@gmail.com',
    customer_whatsapp: '0980001112',
    documents: ['Bất động sản khu vực trung tâm Quận 1', 'Bản đồ quy hoạch'],
    source: 'whatsapp',
    sent_at: '2025-12-06T09:35:00Z',
  },
  {
    id: '20',
    customer_name: 'Đặng Văn Thành',
    customer_email: 'thanhdv@gmail.com',
    customer_whatsapp: '0991112223',
    documents: ['Bất động sản du lịch TTC Land', 'Hợp tác đầu tư căn hộ biển'],
    source: 'email',
    sent_at: '2025-12-05T17:15:00Z',
  }
];
