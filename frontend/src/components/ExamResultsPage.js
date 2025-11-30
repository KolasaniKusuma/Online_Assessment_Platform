import React from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { FaSpinner, FaDownload } from 'react-icons/fa';

ChartJS.register(
    ArcElement,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend
);

const ExamResultsPage = ({ recentSubmissions, isLoading }) => {

    const downloadTableAsPDF = async (submissionId) => {
        const printable = document.getElementById(`printable-${submissionId}`);
        const canvas = await html2canvas(printable, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgProps = pdf.getImageProperties(imgData);
        const imgWidth = pageWidth - 20;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

        let position = 10;
        if (imgHeight < pageHeight) {
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        } else {
            let heightLeft = imgHeight;
            while (heightLeft > 0) {
                pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
                if (heightLeft > 0) {
                    pdf.addPage();
                    position = 0;
                }
            }
        }

        pdf.save(`exam_results_${submissionId}.pdf`);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <FaSpinner className="animate-spin h-12 w-12 text-gray-500" />
            </div>
        );
    }

    if (!Array.isArray(recentSubmissions) || recentSubmissions.length === 0) {
        return <div className="text-center text-lg mt-8 text-gray-600">No submissions found.</div>;
    }

    const localName = localStorage.getItem('userName');
    const localEmail = localStorage.getItem('userEmail');

    return (
        <div className="min-h-screen border-r-4 border-blue-800">
            <div className="container mx-auto p-6">
                {recentSubmissions.map((submission) => {
                    const questions = submission.questions || [];
                    const totalMarks = submission.correctAnswers || 0;
                    const totalQuestions = submission.totalQuestions;
                    const correctAnswersCount = questions.filter(q => q.isCorrect).length;
                    const incorrectAnswersCount = totalQuestions - correctAnswersCount;
                    const scorePercentage = totalQuestions > 0 ? ((totalMarks / totalQuestions) * 100).toFixed(2) : 0;

                    const doughnutData = {
                        labels: ['Correct', 'Incorrect'],
                        datasets: [{
                            data: [correctAnswersCount, incorrectAnswersCount],
                            backgroundColor: ['#4CAF50', '#FF6384'],
                            hoverBackgroundColor: ['#45A049', '#FF6384'],
                        }]
                    };

                    return (
                        <div key={submission._id} className="mb-10 border rounded-lg overflow-hidden shadow-md">
                            <header className="bg-blue-800 text-white p-4 flex justify-between items-center">
                                <div>
                                    <h1 className="text-xl font-semibold">
                                        Exam: {submission.examId?.name}
                                    </h1>
                                    <p className="text-sm">Submitted on: {new Date(submission.submittedAt).toLocaleString()}</p>
                                </div>
                                <button
                                    onClick={() => downloadTableAsPDF(submission._id)}
                                    title="Download as PDF"
                                    className="text-white hover:text-blue-300 text-xl"
                                >
                                    <FaDownload />
                                </button>
                            </header>

                            {/* Printable content */}
                            <div 
                                id={`printable-${submission._id}`} 
                                className="bg-white p-6"
                            >
                                {/* Student Details */}
                                <div className="mb-4">
                                    <h3 className="text-lg font-semibold">Student Details</h3>
                                    <p><strong>Name:</strong> {localName || submission.studentName}</p>
                                    <p><strong>Email:</strong> {localEmail || submission.studentEmail}</p>
                                </div>

                                {/* Exam Info */}
                                <div>
                                    <h1 className="text-xl font-semibold">
                                        Exam: {submission.examId?.name}
                                    </h1>
                                    <p className="text-sm">Submitted on: {new Date(submission.submittedAt).toLocaleString()}</p>
                                </div>

                                {/* Overall Score and Doughnut */}
                                <div className="flex items-center justify-between mt-4 mb-6">
                                    <div>
                                        <h2 className="text-lg font-semibold">Overall Score</h2>
                                        <p className="text-3xl font-bold">{scorePercentage}%</p>
                                        <p className="text-sm mt-1">
                                            Grade: {scorePercentage >= 90 ? 'A' : scorePercentage >= 75 ? 'B' : scorePercentage >= 50 ? 'C' : scorePercentage >= 36 ? 'D' : 'Fail'}
                                        </p>
                                    </div>
                                    <div className="w-48 h-48">
                                        <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                                    </div>
                                </div>

                                {/* Question Analysis Table */}
                                <div className="mt-6 overflow-x-auto">
                                    <h3 className="text-lg font-semibold mb-2">Question-wise Analysis</h3>
                                    <table className="w-full border shadow-sm text-sm">
                                        <thead className="bg-gray-100 text-left">
                                            <tr>
                                                <th className="p-2 border">Sl No</th>
                                                <th className="p-2 border">Question</th>
                                                <th className="p-2 border">Your Answer</th>
                                                <th className="p-2 border">Correct Answer</th>
                                                <th className="p-2 border">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {questions.map((question, idx) => (
                                                <tr key={idx}>
                                                    <td className="p-2 border">{idx + 1}</td>
                                                    <td className="p-2 border">{question.question}</td>
                                                    <td className="p-2 border">{question.userAnswer}</td>
                                                    <td className="p-2 border">{question.correctAnswer}</td>
                                                    <td className={`p-2 border ${question.isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                                                        {question.isCorrect ? 'Correct' : 'Incorrect'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                            </div> {/* End of Printable */}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ExamResultsPage;
