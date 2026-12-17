import { X, Mail, Phone, MapPin, ClipboardList, Clock, Trophy, Star, MessageSquare, Download, Award, CheckCircle2, XCircle, Calendar, BookOpen } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import WhatsAppPhone from '../ui/WhatsAppPhone';
import { useTranslation } from 'react-i18next';
import { Student } from '../../types/student';
import { useGetRank } from '../../features/admin/hooks/useRank';
import { useStudentById } from '../../features/admin/hooks/useStudents';
import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';

interface ViewStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentData: Student | null;
}

export default function ViewStudentModal({ isOpen, onClose, studentData: initialStudentData }: ViewStudentModalProps) {
  const { language } = useLanguage();
  const { t } = useTranslation();

  const { data: studentByIdData, isLoading } = useStudentById(initialStudentData?.id || "");
  const rawStudentById = (studentByIdData?.data as any)?.student || studentByIdData?.data;
  const studentData = initialStudentData
    ? { ...initialStudentData, ...(rawStudentById || {}) }
    : rawStudentById;

  const studentQuizzes: any[] =
    (studentData?.studentQuizzes && studentData.studentQuizzes.length > 0)
      ? studentData.studentQuizzes
      : (initialStudentData?.studentQuizzes && initialStudentData.studentQuizzes.length > 0)
      ? initialStudentData.studentQuizzes
      : (studentData as any)?.student_quizzes || (initialStudentData as any)?.student_quizzes
      || (studentData as any)?.quizzes || (initialStudentData as any)?.quizzes
      || (studentData as any)?.user?.studentQuizzes || (initialStudentData as any)?.user?.studentQuizzes
      || [];

  const coursePurchases: any[] =
    (studentData?.coursePurchases && studentData.coursePurchases.length > 0)
      ? studentData.coursePurchases
      : (initialStudentData?.coursePurchases && initialStudentData.coursePurchases.length > 0)
      ? initialStudentData.coursePurchases
      : (studentData as any)?.course_purchases || (initialStudentData as any)?.course_purchases
      || (studentData as any)?.user?.coursePurchases || (initialStudentData as any)?.user?.coursePurchases
      || [];

  const getCourseImageUrl = (imagePath?: string) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
      return imagePath;
    }
    const baseUrl = ((import.meta.env.VITE_API_URL as string) || 'https://mr-dashboard-lyart.vercel.app').replace(/\/api\/?$/, '');
    return `${baseUrl}/${imagePath.startsWith('/') ? imagePath.slice(1) : imagePath}`;
  };

  const { data: rankData } = useGetRank(studentData?.rankId || "");

  const rank = rankData?.data;

  const studentToken = studentData?.qrToken;
  const qrLink = `https://mr-dashboard-lyart.vercel.app/offline-page?token=${studentToken}`;

  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQRCode = (format: 'png' | 'jpg' = 'png') => {
    const svgElement = qrRef.current?.querySelector('svg')
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const URLObject = window.URL || window.webkitURL || window;
    const blobURL = URLObject.createObjectURL(svgBlob);

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const qrSize = 300;
      const padding = 30;
      const size = qrSize + (padding * 2)
      canvas.width = size;
      canvas.height = size;

      const context = canvas.getContext('2d');
      if (!context) return;

      if (format === 'jpg') {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, size, size);
      }

      context.drawImage(image, padding, padding, qrSize, qrSize);

      const imgType = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const imageURL = canvas.toDataURL(imgType, 1.0);


      const downloadLink = document.createElement('a')
      downloadLink.href = imageURL;
      downloadLink.download = `QR-${studentData?.user.name || 'Student'}.${format}`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URLObject.revokeObjectURL(blobURL);
    }

    image.src = blobURL;
  };



  if (!isOpen || !studentData) return null;

  return (
    <div className="fixed inset-0  !mt-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 font-sans transition-all">
      <div className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">

        {/* Profile Header */}
        <div className="relative h-32 bg-indigo-600 shrink-0">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-0 right-0 w-64 h-64 border-[32px] border-white rounded-full translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 border-[16px] border-white rounded-full -translate-x-1/2 translate-y-1/2"></div>
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 end-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute -bottom-16 start-8 flex items-end gap-6">
            <div className="w-24 h-24 rounded-[22px] bg-white p-1.5 shadow-lg relative">
              {isLoading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-sm rounded-[22px] flex items-center justify-center z-10">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <div className="w-full h-full rounded-[18px] bg-indigo-50 flex items-center justify-center text-indigo-600 text-3xl font-black">
                {studentData.user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="mb-2">
              <h3 className="text-2xl font-black text-gray-900 leading-tight">{studentData.user.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-widest uppercase ${
                  (studentData.user?.status === 'approved' || studentData.user?.status === 'active' || (studentData as any).status === 'approved' || (studentData as any).status === 'active')
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-amber-50 text-amber-600'
                }`}>
                  {(studentData.user?.status === 'approved' || studentData.user?.status === 'active' || (studentData as any).status === 'approved' || (studentData as any).status === 'active')
                    ? t('active')
                    : t('pending')}
                </span>
                <span className="text-gray-400 text-xs font-bold px-2 border-l border-gray-200">
                  {t('id')}: #{studentData.id.slice(0, 8)}
                </span>
              </div>
            </div>
          </div>
        </div>


        {/* Content Body */}
        <div className="flex-1 overflow-y-auto mt-14 p-6 custom-scrollbar">
          {/*Qr Code */}

          <div className='mb-8 flex flex-col'>
            {studentToken ? (
              <div className="flex flex-col items-center justify-center p-4  bg-white ">
                <h3 className="mb-2 text-sm font-semibold text-gray-700">{t('qrCode')}</h3>
                <div ref={qrRef}>
                  <QRCodeSVG
                    value={qrLink}
                    size={150}
                    level="H"
                  />
                </div>
                <div className="flex items-center justify-center gap-2 mt-4">
                  <button
                    onClick={() => downloadQRCode('jpg')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t('download')}
                  </button>
                </div>
              </div>
            ) : (
              <p></p>
            )}



          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">


            {/* Contact Information */}
            <div className="space-y-6">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[2px] mb-4">{t('contactInfo')}</h4>

              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{t('email')}</p>
                  <p className="text-sm font-bold text-gray-800 break-all">{studentData.user.email || "-"}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{t('phone')}</p>
                  <WhatsAppPhone
                    phone={studentData.user.phone ? `${studentData.user.code_country || ""} ${studentData.user.phone}` : "-"}
                    className="text-sm font-bold text-gray-800"
                  />
                </div>
               
              </div>

                <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{t('parentPhone')}</p>
                  <WhatsAppPhone
                    phone={studentData.user?.parentNumber || studentData.parentNumber || "—"}
                    className="text-sm font-bold text-gray-800"
                  />
                </div>
               
              </div>

              <div className="flex items-start gap-4 group">
                <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{t('country')}</p>
                  <p className="text-sm font-bold text-gray-800">{studentData.country}</p>
                </div>
              </div>
                           
            </div>

            {/* Academic Information */}
            <div className="space-y-6">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[2px] mb-4">{t('academicInfo')}</h4>

              <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-indigo-900">{t('plan')}</p>
                </div>
                <p className="text-sm font-black text-indigo-600">
                  {studentData.plan?.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2 text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    <p className="text-[10px] font-bold uppercase tracking-wider">{t('sessions')}</p>
                  </div>
                  <p className="text-lg font-black text-gray-900">
                    {studentData.sessions_attended} / {studentData.sessions}
                  </p>
                  <div className="w-full h-1 bg-gray-200 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all"
                      style={{ width: `${(studentData.sessions_attended / (studentData.sessions || 1)) * 100}%` }}
                    />
                  </div>
                  
                </div>
                

              </div>
              <div className="flex items-start gap-6 group pt-2 border-t border-gray-100">
                <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-amber-50 group-hover:text-amber-600 transition-colors shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                    {language === 'ar' ? 'المرحلة الدراسية' : 'Level'}
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    {(() => {
                      const isArabic = language === 'ar';
                      const rankTranslation = (rank as any)?.translations?.find((t: any) => t.lang === (isArabic ? 'ar' : 'en'));
                      return rankTranslation?.name || (isArabic ? (rank?.name_ar || rank?.name || rank?.name_en) : (rank?.name_en || rank?.name || rank?.name_ar)) || '---';
                    })()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                    {language === 'ar' ? 'الصف الدراسي' : 'Stage'}
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    {(() => {
                      const isArabic = language === 'ar';
                      const stageTranslation = (studentData.stage as any)?.translations?.find((t: any) => t.lang === (isArabic ? 'ar' : 'en'));
                      return stageTranslation?.name || (isArabic ? (studentData.stage?.name_ar || studentData.stage?.name || studentData.stage?.name_en) : (studentData.stage?.name_en || studentData.stage?.name || studentData.stage?.name_ar)) || '---';
                    })()}
                  </p>
                </div>
              </div> 
            </div>
          </div>

          {/* Purchased Courses Section */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[2px]">
                {t('purchasedCourses') || (language === 'ar' ? 'الكورسات المشتراة' : 'Purchased Courses')}
              </h4>
              {coursePurchases && coursePurchases.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                  {coursePurchases.length} {language === 'ar' ? (coursePurchases.length > 1 ? 'كورسات' : 'كورس') : (coursePurchases.length > 1 ? 'Courses' : 'Course')}
                </span>
              )}
            </div>

            {coursePurchases && coursePurchases.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {coursePurchases.map((purchase: any) => {
                  const course = purchase.course || {};
                  const title = language === 'ar'
                    ? (course.title_ar || course.title_en || course.title || 'كورس')
                    : (course.title_en || course.title_ar || course.title || 'Course');
                  const price = course.price;
                  const purchaseDate = purchase.purchasedAt || purchase.createdAt;
                  const imgUrl = getCourseImageUrl(course.image);

                  return (
                    <div
                      key={purchase.id || Math.random()}
                      className="bg-white hover:bg-emerald-50/20 rounded-2xl p-3.5 border border-gray-100 transition-all hover:border-emerald-200 flex items-start gap-3 shadow-xs"
                    >
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 font-bold overflow-hidden border border-emerald-100/80">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <BookOpen className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-gray-900 leading-snug truncate" title={title}>
                          {title}
                        </h5>

                        <div className="flex items-center gap-2.5 mt-2 flex-wrap text-[11px]">
                          {price !== undefined && price !== null && (
                            <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100/60">
                              {price} {language === 'ar' ? 'ج.م' : 'EGP'}
                            </span>
                          )}
                          {purchaseDate && (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-gray-400">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              {new Date(purchaseDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-gray-50/50 rounded-2xl p-6 border border-gray-100 border-dashed flex flex-col items-center justify-center text-center">
                <BookOpen className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-sm font-bold text-gray-500">
                  {t('noPurchasedCourses') || (language === 'ar' ? 'لا يوجد كورسات مشتراة' : 'No purchased courses')}
                </p>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="mt-8 space-y-6">
            <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[2px] mb-4">{t('reviews') || 'Reviews'}</h4>
            {studentData.user?.reviewsReceived && studentData.user.reviewsReceived.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studentData.user.reviewsReceived.map((review: any) => (
                  <div key={review.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                          {review.reviewer?.name?.charAt(0).toUpperCase() || 'R'}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">{review.reviewer?.name || t('reviewer')}</p>
                          <p className="text-[10px] text-gray-400 font-bold">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-md">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span className="text-[10px] font-bold text-amber-600">{review.rating}</span>
                      </div>
                    </div>
                    {review.comment && (
                      <div className="bg-white p-3 rounded-xl border border-gray-100">
                        <p className="text-xs text-gray-600 font-medium leading-relaxed flex gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                          {review.comment}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50/50 rounded-2xl p-8 border border-gray-100 border-dashed flex flex-col items-center justify-center text-center">
                <MessageSquare className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-sm font-bold text-gray-500">{t('noReviewsYet') || 'No reviews yet'}</p>
              </div>
            )}
          </div>

          {/* Quizzes Section */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-[2px]">
                {t('studentQuizzes') || 'Student Quizzes'}
              </h4>
              {studentQuizzes && studentQuizzes.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                  {studentQuizzes.length}
                </span>
              )}
            </div>

            {studentQuizzes && studentQuizzes.length > 0 ? (
              <div className="bg-gray-50/50 rounded-2xl p-2.5 border border-gray-100">
                <div className="max-h-56 overflow-y-auto px-1 space-y-2.5 custom-scrollbar">
                  {studentQuizzes.map((item: any) => {
                    const quizObj = item.quiz || item;
                    const quizTitle = language === 'ar'
                      ? (quizObj.title_ar || quizObj.title || quizObj.title_en || quizObj.name || t('quiz'))
                      : (quizObj.title_en || quizObj.title || quizObj.title_ar || quizObj.name || t('quiz'));

                    const courseName = language === 'ar'
                      ? (quizObj.course?.title_ar || quizObj.course?.title || quizObj.course?.name || quizObj.course?.name_ar || item.course?.title_ar || item.course?.title || item.course?.name || quizObj.courseName || item.courseName)
                      : (quizObj.course?.title_en || quizObj.course?.title || quizObj.course?.name || quizObj.course?.name_en || item.course?.title_en || item.course?.title || item.course?.name || quizObj.courseName || item.courseName);

                    const score = Number(item.score ?? item.result ?? 0);
                    const totalPoints = Number(item.total_points ?? item.totalPoints ?? quizObj.total_points ?? 0);
                    const passPoints = Number(item.pass_points ?? item.passPoints ?? quizObj.pass_points ?? 0);
                    const isPassed = typeof item.passed === 'boolean'
                      ? item.passed
                      : (passPoints > 0 ? score >= passPoints : true);

                    const durationMin = quizObj.duration_min || quizObj.duration;
                    const submissionDate = item.submittedAt || item.submitted_at || item.createdAt || item.created_at;

                    return (
                      <div
                        key={item.id || item.quiz_id || Math.random()}
                        className="bg-white hover:bg-indigo-50/30 rounded-xl p-3.5 border border-gray-100 transition-all hover:border-indigo-200 flex items-center justify-between gap-3 shadow-xs"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div
                            className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                              isPassed ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                            }`}
                          >
                            <Award className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h5 className="text-xs font-bold text-gray-900 leading-snug truncate">
                              {quizTitle}
                            </h5>

                            <div className="flex items-center gap-2.5 mt-1 flex-wrap">
                              {courseName && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                                  <BookOpen className="w-2.5 h-2.5" />
                                  {courseName}
                                </span>
                              )}
                              {durationMin ? (
                                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                                  <Clock className="w-2.5 h-2.5 text-gray-400" />
                                  {durationMin} {language === 'ar' ? 'دقيقة' : 'min'}
                                </span>
                              ) : null}
                              {submissionDate ? (
                                <span className="flex items-center gap-1 text-[10px] font-medium text-gray-400">
                                  <Calendar className="w-2.5 h-2.5 text-gray-400" />
                                  {new Date(submissionDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        {/* Status & Score */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isPassed
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                                : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                            }`}
                          >
                            {isPassed ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <XCircle className="w-3 h-3 text-rose-600" />
                            )}
                            {isPassed ? (t('passed') || 'Passed') : (t('failed') || 'Failed')}
                          </span>
                          <div className="text-end">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block leading-tight">
                              {t('score') || (language === 'ar' ? 'الدرجة' : 'Score')}
                            </span>
                            <span className="text-xs font-black text-gray-900 leading-tight">
                              {score}{' '}
                              <span className="text-[10px] font-semibold text-gray-400">/ {totalPoints}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-gray-50/50 rounded-2xl p-6 border border-gray-100 border-dashed flex flex-col items-center justify-center text-center">
                <Award className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-sm font-bold text-gray-500">{t('noQuizzesYet') || 'No quizzes yet'}</p>
              </div>
            )}
          </div>


        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-gray-100 bg-white shrink-0">
          <button
            onClick={onClose}
            className="w-full px-6 py-3.5 bg-gray-900 hover:bg-black text-white rounded-2xl transition-all font-bold text-xs shadow-lg active:scale-95"
          >
            {t('close')}
          </button>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}} />
    </div>
  );
}
