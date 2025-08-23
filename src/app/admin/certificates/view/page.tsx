
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CertificateData } from '@/types/certificate';
import { Button } from '@/components/ui/button';
import { Loader2, Printer } from 'lucide-react';
import Image from 'next/image';

export default function CertificateViewPage() {
  const [certificateData, setCertificateData] = useState<CertificateData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const data = localStorage.getItem('certificateDataForPrinting');
    if (data) {
      setCertificateData(JSON.parse(data));
    } else {
      // Redirect back if no data is found, maybe show a toast
      router.push('/admin/certificates');
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!certificateData) {
    return <div className="flex justify-center items-center h-screen"><p>No certificate data found. Please generate one first.</p></div>;
  }
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
        <style jsx global>{`
            @media print {
              body * {
                visibility: hidden;
              }
              .printable-area, .printable-area * {
                visibility: visible;
              }
              .printable-area {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                height: 100%;
              }
              .no-print {
                display: none;
              }
            }
            @page {
                size: A4;
                margin: 0;
            }
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        `}</style>

        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col items-center justify-center p-4 no-print">
            <Button onClick={handlePrint} className="mb-4">
                <Printer className="mr-2 h-4 w-4" /> Print Certificate
            </Button>
            <div className="w-[210mm] min-h-[297mm] bg-white text-black shadow-lg p-12 printable-area" dir="rtl">
                <header className="flex justify-between items-start mb-6">
                    <div className="text-center">
                        <p className="font-bold">الجمهورية الجزائرية الديمقراطية الشعبية</p>
                        <p className="font-bold">وزارة التعليم العالي والبحث العلمي</p>
                        <p className="font-bold">{certificateData.incubatorManagerOf}</p>
                    </div>
                    <div className="flex flex-col items-center">
                         {/* Placeholder for logos */}
                        <div className="h-20 w-20 bg-gray-200 mb-2 flex items-center justify-center text-xs">Logo 1</div>
                         <div className="h-20 w-20 bg-gray-200 flex items-center justify-center text-xs">Logo 2</div>
                    </div>
                </header>

                <div className="text-center my-4">
                     <p>رقم: {certificateData.certificateNumber}</p>
                </div>

                <div className="text-center my-8">
                    <h1 className="text-2xl font-bold underline">شهادة توطين / تحضين "مشروع مبتكر ضمن قرار 1275"</h1>
                </div>

                <div className="text-right space-y-1 text-md">
                    <p>أنا الممضي أسفله، السيد(ة): {certificateData.signatoryName}</p>
                    <p>مسير(ة) حاضنة الأعمال: {certificateData.incubatorManagerOf} (Incubateur de l'université de Tébessa)</p>
                    <p>المقر الاجتماعي / العنوان: {certificateData.incubatorAddress}</p>
                    {certificateData.incubatorLabelNumber && <p>رقم علامة الحاضنة (إن وجدت): {certificateData.incubatorLabelNumber}</p>}
                    <p>تاريخ تسليم العلامة: {certificateData.labelDeliveryDate}</p>
                </div>

                <div className="text-right my-6">
                    <p>أشهد أن الطالب / الطلبة التالية أسمائهم:</p>
                </div>

                <table className="w-full border-collapse border border-black text-center mb-6">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-black p-1">الاسم واللقب</th>
                            <th className="border border-black p-1">تاريخ ومكان الازدياد</th>
                            <th className="border border-black p-1">رقم تسجيل الطالب</th>
                            <th className="border border-black p-1">الطور الدراسي</th>
                            <th className="border border-black p-1">التخصص</th>
                            <th className="border border-black p-1">الكلية/المعهد</th>
                        </tr>
                    </thead>
                    <tbody>
                        {certificateData.students.map((student, index) => (
                            <tr key={index}>
                                <td className="border border-black p-1">{student.fullName}</td>
                                <td className="border border-black p-1">{student.dob} بـ {student.pob}</td>
                                <td className="border border-black p-1">{student.registrationNumber}</td>
                                <td className="border border-black p-1">{student.academicLevel}</td>
                                <td className="border border-black p-1">{student.specialization}</td>
                                <td className="border border-black p-1">{student.faculty}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                <div className="text-right my-6">
                    <p>تحت إشراف الأستاذ / الأساتذة التالية أسمائهم:</p>
                </div>
                
                <table className="w-full border-collapse border border-black text-center mb-6">
                     <thead>
                        <tr className="bg-gray-200">
                            <th className="border border-black p-1">الاسم واللقب</th>
                            <th className="border border-black p-1">الرتبة</th>
                            <th className="border border-black p-1">التخصص</th>
                            <th className="border border-black p-1">الكلية/المعهد</th>
                        </tr>
                    </thead>
                    <tbody>
                        {certificateData.supervisors.map((supervisor, index) => (
                             <tr key={index}>
                                <td className="border border-black p-1">{supervisor.fullName}</td>
                                <td className="border border-black p-1">{supervisor.rank}</td>
                                <td className="border border-black p-1">{supervisor.specialization}</td>
                                <td className="border border-black p-1">{supervisor.faculty}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="text-right my-6 space-y-2">
                    <p>تم احتضانه على مستوى حاضنة الأعمال الجامعة الشهيد الشيخ العربي التبسي بمشروع تحت اسم:</p>
                    <p className="font-bold text-center text-lg">{certificateData.projectName}</p>
                </div>

                 <div className="text-right my-6">
                    <p>خلال السنة الجامعية {certificateData.academicYear}.</p>
                    <p>سلمت هذه الشهادة بطلب من المعني(ة) للإدلاء بها في حدود ما يسمح به القانون.</p>
                </div>
                
                <div className="flex justify-between items-end mt-12">
                     <div className="text-center">
                        <p>حرر في {certificateData.issuePlace} بتاريخ {certificateData.issueDate}</p>
                    </div>
                    <div className="text-center">
                        <p className="font-bold">مدير الحاضنة</p>
                        <div className="w-48 h-24 border-dashed border-2 mt-2 flex items-center justify-center text-gray-400">
                            (توقيع وختم)
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </>
  );
}
