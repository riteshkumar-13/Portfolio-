import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import {
  AcademicCourse,
  EducationRecord,
  PortfolioDocument,
  SemesterResult,
} from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '@/components/ui/Primitives';

export default function AdminAcademicsPage() {
  const [education, setEducation] = useState<EducationRecord[]>([]);
  const [semesters, setSemesters] = useState<SemesterResult[]>([]);
  const [courses, setCourses] = useState<AcademicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Education Form
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduForm, setEduForm] = useState({
    id: undefined as number | undefined,
    level: 'btech' as EducationRecord['level'],
    institution: '',
    board_or_university: '',
    degree_or_stream: '',
    admission_year: '',
    passing_year: '',
    percentage: '',
    marks_obtained: '',
    total_marks: '',
    current_cgpa: '',
    cgpa_scale: '10.0',
    marksheet_url: '',
    notes: '',
    sort_order: '0',
  });

  // Semester Form
  const [showSemForm, setShowSemForm] = useState(false);
  const [semForm, setSemForm] = useState({
    id: undefined as number | undefined,
    education_id: 1,
    semester_label: '',
    sgpa: '',
    cgpa: '',
    credits: '',
    marksheet_url: '',
    notes: '',
    sort_order: '1',
  });

  // Subject Form
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseForm, setCourseForm] = useState({
    id: undefined as number | undefined,
    education_id: 1,
    course_code: '',
    course_name: '',
    semester: '',
    credits: '',
    marks_obtained: '',
    max_marks: '100',
    grade: '',
    grade_points: '',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        education: EducationRecord[];
        semesters: SemesterResult[];
        courses: AcademicCourse[];
      }>('/api/academics');
      setEducation(res.education);
      setSemesters(res.semesters);
      setCourses(res.courses);
      const btech = res.education.find((e) => e.level === 'btech') ?? res.education[0];
      if (btech) {
        setSemForm((s) => ({ ...s, education_id: btech.id }));
        setCourseForm((c) => ({ ...c, education_id: btech.id }));
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load academic records',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const uploadMarksheet = async (
    file: File | null,
    title: string,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('doc_type', 'marksheet');
    fd.append('is_public', 'true');
    try {
      const res = await apiRequest<{ document: PortfolioDocument }>(
        '/api/admin/documents',
        { method: 'POST', body: fd }
      );
      onDone(res.document.public_url);
      setFeedback({ type: 'success', text: 'Marksheet uploaded and attached.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Marksheet upload failed',
      });
    }
  };

  const saveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = { ...eduForm, sort_order: Number(eduForm.sort_order) || 0 };
    try {
      if (eduForm.id) {
        await apiRequest(`/api/admin/education/${eduForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/education', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowEduForm(false);
      setFeedback({ type: 'success', text: 'Education record saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save education record',
      });
    }
  };

  const saveSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      education_id: Number(semForm.education_id),
      semester_label: semForm.semester_label,
      sgpa: Number(semForm.sgpa),
      cgpa: semForm.cgpa.trim() === '' ? null : Number(semForm.cgpa),
      credits: semForm.credits.trim() === '' ? null : Number(semForm.credits),
      marksheet_url: semForm.marksheet_url,
      notes: semForm.notes,
      sort_order: Number(semForm.sort_order) || 0,
    };
    try {
      if (semForm.id) {
        await apiRequest(`/api/admin/semesters/${semForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/semesters', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowSemForm(false);
      setFeedback({ type: 'success', text: 'Semester result saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save semester result',
      });
    }
  };

  const deleteSemester = async (id: number) => {
    if (!window.confirm('Delete this semester result?')) return;
    await apiRequest(`/api/admin/semesters/${id}`, { method: 'DELETE' });
    setFeedback({ type: 'success', text: 'Semester deleted.' });
    await load();
  };

  const saveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      education_id: Number(courseForm.education_id),
      course_code: courseForm.course_code,
      course_name: courseForm.course_name,
      semester: courseForm.semester,
      credits: courseForm.credits.trim() === '' ? null : Number(courseForm.credits),
      marks_obtained:
        courseForm.marks_obtained.trim() === ''
          ? null
          : Number(courseForm.marks_obtained),
      max_marks:
        courseForm.max_marks.trim() === '' ? 100 : Number(courseForm.max_marks),
      grade: courseForm.grade,
      grade_points:
        courseForm.grade_points.trim() === '' ? null : Number(courseForm.grade_points),
      notes: courseForm.notes,
    };
    try {
      if (courseForm.id) {
        await apiRequest(`/api/admin/courses/${courseForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowCourseForm(false);
      setFeedback({ type: 'success', text: 'Subject result saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save subject',
      });
    }
  };

  const deleteCourse = async (id: number) => {
    if (!window.confirm('Delete this subject result?')) return;
    await apiRequest(`/api/admin/courses/${id}`, { method: 'DELETE' });
    setFeedback({ type: 'success', text: 'Subject deleted.' });
    await load();
  };

  return (
    <>
      <SEOHead
        title="Education & Academic Results CMS — Admin"
        description="Edit Class 10, Class 12, B.Tech CGPA, semester SGPA, subject marks, and marksheets."
      />
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Education, Semester Results &amp; Marks CMS
          </h1>
          <p className="text-sm text-ink-muted">
            Update Class 10, Class 12, B.Tech CGPA, semester SGPA/CGPA, subject marks,
            and upload marksheets.
          </p>
        </div>

        {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

        {/* 1. Education Records */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">
              Education Timeline (Class 10 / Class 12 / B.Tech)
            </h2>
            <Button
              size="sm"
              onClick={() => {
                setEduForm({
                  id: undefined,
                  level: 'other',
                  institution: '',
                  board_or_university: '',
                  degree_or_stream: '',
                  admission_year: '',
                  passing_year: '',
                  percentage: '',
                  marks_obtained: '',
                  total_marks: '',
                  current_cgpa: '',
                  cgpa_scale: '10.0',
                  marksheet_url: '',
                  notes: '',
                  sort_order: '4',
                });
                setShowEduForm(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Education
            </Button>
          </div>

          {showEduForm && (
            <Card>
              <form onSubmit={saveEducation} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Select
                    label="Level"
                    value={eduForm.level}
                    onChange={(e) =>
                      setEduForm((f) => ({
                        ...f,
                        level: e.target.value as EducationRecord['level'],
                      }))
                    }
                  >
                    <option value="btech">B.Tech</option>
                    <option value="class_12">Class 12</option>
                    <option value="class_10">Class 10</option>
                    <option value="other">Other</option>
                  </Select>
                  <Input
                    label="College / School Name"
                    required
                    value={eduForm.institution}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, institution: e.target.value }))
                    }
                  />
                  <Input
                    label="Board / University Affiliation"
                    value={eduForm.board_or_university}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, board_or_university: e.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label="Degree / Branch / Stream"
                    required
                    value={eduForm.degree_or_stream}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, degree_or_stream: e.target.value }))
                    }
                  />
                  <Input
                    label="Admission Year"
                    value={eduForm.admission_year}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, admission_year: e.target.value }))
                    }
                  />
                  <Input
                    label="Passing / Expected Year"
                    value={eduForm.passing_year}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, passing_year: e.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-5">
                  <Input
                    label="Percentage"
                    placeholder="88.20%"
                    value={eduForm.percentage}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, percentage: e.target.value }))
                    }
                  />
                  <Input
                    label="Marks Obtained"
                    value={eduForm.marks_obtained}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, marks_obtained: e.target.value }))
                    }
                  />
                  <Input
                    label="Total Marks"
                    value={eduForm.total_marks}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, total_marks: e.target.value }))
                    }
                  />
                  <Input
                    label="Current CGPA"
                    placeholder="e.g. 8.50"
                    value={eduForm.current_cgpa}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, current_cgpa: e.target.value }))
                    }
                  />
                  <Input
                    label="CGPA Scale"
                    value={eduForm.cgpa_scale}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, cgpa_scale: e.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 items-end">
                  <Input
                    label="Marksheet URL"
                    value={eduForm.marksheet_url}
                    onChange={(e) =>
                      setEduForm((f) => ({ ...f, marksheet_url: e.target.value }))
                    }
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted w-fit">
                    <Upload className="h-4 w-4 text-accent" />
                    Upload Marksheet (PDF/Image)
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) =>
                        uploadMarksheet(
                          e.target.files?.[0] ?? null,
                          `${eduForm.degree_or_stream || 'Education'} Marksheet`,
                          (url) => setEduForm((f) => ({ ...f, marksheet_url: url }))
                        )
                      }
                    />
                  </label>
                </div>

                <Textarea
                  label="Notes"
                  rows={2}
                  value={eduForm.notes}
                  onChange={(e) => setEduForm((f) => ({ ...f, notes: e.target.value }))}
                />

                <div className="flex gap-3">
                  <Button type="submit">Save Education Record</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowEduForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {loading ? (
            <Skeleton className="h-32" />
          ) : (
            <div className="space-y-3">
              {education.map((ed) => (
                <Card
                  key={ed.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ink">{ed.degree_or_stream}</h3>
                      {ed.percentage && <Badge variant="success">{ed.percentage}</Badge>}
                      {ed.current_cgpa && (
                        <Badge variant="accent">CGPA {ed.current_cgpa}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {ed.institution} · {ed.board_or_university}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEduForm({
                        id: ed.id,
                        level: ed.level,
                        institution: ed.institution,
                        board_or_university: ed.board_or_university,
                        degree_or_stream: ed.degree_or_stream,
                        admission_year: ed.admission_year,
                        passing_year: ed.passing_year,
                        percentage: ed.percentage,
                        marks_obtained: ed.marks_obtained,
                        total_marks: ed.total_marks,
                        current_cgpa: ed.current_cgpa,
                        cgpa_scale: ed.cgpa_scale,
                        marksheet_url: ed.marksheet_url,
                        notes: ed.notes,
                        sort_order: String(ed.sort_order),
                      });
                      setShowEduForm(true);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* 2. Semester-Wise SGPA/CGPA */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Semester-Wise SGPA / CGPA Results
              </h2>
              <p className="text-xs text-ink-muted">
                Drives the semester performance chart and result cards.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setSemForm({
                  id: undefined,
                  education_id:
                    education.find((e) => e.level === 'btech')?.id ??
                    education[0]?.id ??
                    1,
                  semester_label: `Semester ${semesters.length + 1}`,
                  sgpa: '',
                  cgpa: '',
                  credits: '',
                  marksheet_url: '',
                  notes: '',
                  sort_order: String(semesters.length + 1),
                });
                setShowSemForm(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Semester Result
            </Button>
          </div>

          {showSemForm && (
            <Card>
              <form onSubmit={saveSemester} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-4">
                  <Input
                    label="Semester Label"
                    required
                    placeholder="Semester 1"
                    value={semForm.semester_label}
                    onChange={(e) =>
                      setSemForm((f) => ({ ...f, semester_label: e.target.value }))
                    }
                  />
                  <Input
                    label="SGPA"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={semForm.sgpa}
                    onChange={(e) => setSemForm((f) => ({ ...f, sgpa: e.target.value }))}
                  />
                  <Input
                    label="Cumulative CGPA (Optional)"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={semForm.cgpa}
                    onChange={(e) => setSemForm((f) => ({ ...f, cgpa: e.target.value }))}
                  />
                  <Input
                    label="Credits (Optional)"
                    type="number"
                    step="0.5"
                    value={semForm.credits}
                    onChange={(e) =>
                      setSemForm((f) => ({ ...f, credits: e.target.value }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 items-end">
                  <Input
                    label="Semester Marksheet URL"
                    value={semForm.marksheet_url}
                    onChange={(e) =>
                      setSemForm((f) => ({ ...f, marksheet_url: e.target.value }))
                    }
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted w-fit">
                    <Upload className="h-4 w-4 text-accent" />
                    Upload Semester Marksheet
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={(e) =>
                        uploadMarksheet(
                          e.target.files?.[0] ?? null,
                          `${semForm.semester_label || 'Semester'} Marksheet`,
                          (url) => setSemForm((f) => ({ ...f, marksheet_url: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <div className="flex gap-3">
                  <Button type="submit">Save Semester Result</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowSemForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {semesters.length === 0 ? (
            <EmptyState
              title="No semester results entered"
              description="Add verified semester SGPA/CGPA scores above when available."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {semesters.map((s) => (
                <Card key={s.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-bold text-ink">{s.semester_label}</p>
                    <p className="font-mono text-xs text-accent">
                      SGPA: {s.sgpa.toFixed(2)}
                      {s.cgpa !== null ? ` · CGPA: ${s.cgpa.toFixed(2)}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSemForm({
                          id: s.id,
                          education_id: s.education_id,
                          semester_label: s.semester_label,
                          sgpa: String(s.sgpa),
                          cgpa: s.cgpa !== null ? String(s.cgpa) : '',
                          credits: s.credits !== null ? String(s.credits) : '',
                          marksheet_url: s.marksheet_url,
                          notes: s.notes,
                          sort_order: String(s.sort_order),
                        });
                        setShowSemForm(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => deleteSemester(s.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* 3. Subject-Wise Marks & Grades */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Subject-Wise Marks &amp; Grades</h2>
            <Button
              size="sm"
              onClick={() => {
                setCourseForm({
                  id: undefined,
                  education_id:
                    education.find((e) => e.level === 'btech')?.id ??
                    education[0]?.id ??
                    1,
                  course_code: '',
                  course_name: '',
                  semester: '',
                  credits: '',
                  marks_obtained: '',
                  max_marks: '100',
                  grade: '',
                  grade_points: '',
                  notes: '',
                });
                setShowCourseForm(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Subject Result
            </Button>
          </div>

          {showCourseForm && (
            <Card>
              <form onSubmit={saveCourse} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label="Subject Code (Optional)"
                    value={courseForm.course_code}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, course_code: e.target.value }))
                    }
                  />
                  <Input
                    label="Subject Name"
                    required
                    value={courseForm.course_name}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, course_name: e.target.value }))
                    }
                  />
                  <Input
                    label="Semester / Class"
                    required
                    placeholder="Semester 1 or Class 12"
                    value={courseForm.semester}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, semester: e.target.value }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-5">
                  <Input
                    label="Marks Obtained"
                    type="number"
                    step="0.5"
                    value={courseForm.marks_obtained}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, marks_obtained: e.target.value }))
                    }
                  />
                  <Input
                    label="Max Marks"
                    type="number"
                    value={courseForm.max_marks}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, max_marks: e.target.value }))
                    }
                  />
                  <Input
                    label="Grade"
                    value={courseForm.grade}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, grade: e.target.value }))
                    }
                  />
                  <Input
                    label="Grade Points"
                    type="number"
                    step="0.1"
                    value={courseForm.grade_points}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, grade_points: e.target.value }))
                    }
                  />
                  <Input
                    label="Credits"
                    type="number"
                    step="0.5"
                    value={courseForm.credits}
                    onChange={(e) =>
                      setCourseForm((f) => ({ ...f, credits: e.target.value }))
                    }
                  />
                </div>
                <div className="flex gap-3">
                  <Button type="submit">Save Subject</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCourseForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {courses.length > 0 && (
            <div className="space-y-2.5">
              {courses.map((c) => (
                <Card key={c.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-ink">
                      {c.course_code ? `${c.course_code} · ` : ''}
                      {c.course_name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {c.semester}
                      {c.marks_obtained !== null
                        ? ` · Marks: ${c.marks_obtained}/${c.max_marks}`
                        : ''}
                      {c.grade ? ` · Grade: ${c.grade}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCourseForm({
                          id: c.id,
                          education_id: c.education_id,
                          course_code: c.course_code,
                          course_name: c.course_name,
                          semester: c.semester,
                          credits: c.credits !== null ? String(c.credits) : '',
                          marks_obtained:
                            c.marks_obtained !== null ? String(c.marks_obtained) : '',
                          max_marks: String(c.max_marks || 100),
                          grade: c.grade,
                          grade_points:
                            c.grade_points !== null ? String(c.grade_points) : '',
                          notes: c.notes,
                        });
                        setShowCourseForm(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => deleteCourse(c.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
