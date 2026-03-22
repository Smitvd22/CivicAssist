import { NextResponse } from 'next/server';

type AdminScheme = {
  id: string;
  name: string;
  category: string;
  state: string;
  complexity: string;
  totalApplicants: number;
  updatedAt: string;
};

type AdminProfile = {
  id: string;
  name: string;
  email: string;
  state: string;
  category: string;
  optedSchemes: number;
  createdAt: string;
};

const STATIC_SCHEMES: AdminScheme[] = [
  {
    id: 'pmay-urban',
    name: 'PM Awas Yojana (Urban)',
    category: 'Housing',
    state: 'All India',
    complexity: 'low',
    totalApplicants: 1820,
    updatedAt: '2024-12-15T09:00:00.000Z'
  },
  {
    id: 'skill-india',
    name: 'Skill India Mission',
    category: 'Education',
    state: 'All India',
    complexity: 'medium',
    totalApplicants: 940,
    updatedAt: '2024-12-11T09:00:00.000Z'
  },
  {
    id: 'kalia',
    name: 'KALIA Yojana',
    category: 'Agriculture',
    state: 'Odisha',
    complexity: 'medium',
    totalApplicants: 640,
    updatedAt: '2024-12-05T09:00:00.000Z'
  },
  {
    id: 'ladli-laxmi',
    name: 'Ladli Laxmi Yojana',
    category: 'Women & Child',
    state: 'Madhya Pradesh',
    complexity: 'high',
    totalApplicants: 220,
    updatedAt: '2024-12-02T09:00:00.000Z'
  },
  {
    id: 'startup-india',
    name: 'Startup India Seed Fund',
    category: 'Entrepreneurship',
    state: 'All India',
    complexity: 'medium',
    totalApplicants: 410,
    updatedAt: '2024-11-28T09:00:00.000Z'
  }
];

const STATIC_PROFILES: AdminProfile[] = [
  {
    id: 'usr-101',
    name: 'Asha Singh',
    email: 'asha@example.com',
    state: 'Maharashtra',
    category: 'OBC',
    optedSchemes: 3,
    createdAt: '2024-10-04T10:00:00.000Z'
  },
  {
    id: 'usr-102',
    name: 'Raj Patel',
    email: 'raj@example.com',
    state: 'Gujarat',
    category: 'General',
    optedSchemes: 1,
    createdAt: '2024-09-21T10:00:00.000Z'
  },
  {
    id: 'usr-103',
    name: 'Maryam Khan',
    email: 'maryam@example.com',
    state: 'Delhi',
    category: 'EWS',
    optedSchemes: 2,
    createdAt: '2024-07-12T10:00:00.000Z'
  },
  {
    id: 'usr-104',
    name: 'Prakash Rao',
    email: 'prakash@example.com',
    state: 'Telangana',
    category: 'SC',
    optedSchemes: 4,
    createdAt: '2024-06-02T10:00:00.000Z'
  }
];

const STATIC_SUMMARY = {
  schemes: STATIC_SCHEMES,
  profiles: STATIC_PROFILES,
  source: 'static',
  message: 'Demo data only. Connect the backend to replace this snapshot.'
};

export const revalidate = 0;

export async function GET() {
  return NextResponse.json(STATIC_SUMMARY);
}
