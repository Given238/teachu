export type Role = 'student' | 'tutor'

export type Profile = {
  id: string
  role: Role
  full_name: string
  username: string | null
  grade: string | null
  school: string | null
  avatar_url: string | null
  created_at: string
}

export type TutorProfile = {
  id: string
  bio: string
  subjects: string[]
  grades: string | null
  modes: ('Online' | 'Onsite')[]
  price_from: number | null
  photo_url: string | null
  whatsapp: string | null
  is_public: boolean
}

export type Lesson = {
  id: string
  student_id: string
  tutor_id: string
  subject: string
  topic: string
  date: string
  start_time: string | null
  end_time: string | null
  mode: 'Online' | 'Onsite'
  status: 'scheduled' | 'done'
  summary: string[]
  tutor_note: string | null
  homework: string | null
  quiz_score: number | null
}

export type Exam = {
  id: string
  student_id: string
  created_by: string | null
  type: 'UH' | 'PTS' | 'PAS' | 'Try out'
  subject: string
  date: string
  scope: string | null
  score: number | null
}

export type Resource = {
  id: string
  title: string
  type: 'materi' | 'past_paper' | 'latihan'
  subject: string
  grade: string | null
  file_path: string
  size_bytes: number | null
  lesson_id: string | null
  uploaded_by: string | null
  created_at: string
}
