import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { getStudentResult } from '../redux/actions/resultActions';
import { FaSpinner, FaDownload } from "react-icons/fa";
import GoBackButton from './GoBackButton';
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

ChartJS.register(
    ArcElement,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend
);

const StudentResult = () => {
    const { id } = useParams();
    const { results, error } = useSelector(state => state.studentResult);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchStudentResults = async () => {
            setLoading(true);
            await dispatch(getStudentResult(id)).finally(() => setLoading(false));
        };
        fetchStudentResults();
    }, [dispatch, id]);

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

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <FaSpinner className="animate-spin text-gray-500" size={24} />
                <p className="text-gray-500 ml-2">Loading...</p>
            </div>
        );
    }

    if (error) {
        return (
            <>
                <div className="flex justify-center items-center py-12">
                    <p className="text-red-600">{error.error || "No results found for this user."}</p>
                </div>
                <div> <GoBackButton /></div>
            </>
        );
    }

    if (!results) {
        return <p>No student results found.</p>;
    }

    return (
        <div className="container mx-auto p-6 mb-16">
            <h1 className="text-3xl font-bold mb-4 text-center">Results for {results?.user?.name}</h1>

            <div className="mb-6 p-4 border rounded-lg bg-gray-100 shadow-lg">
                <h2 className="text-xl font-semibold mb-2">Student Profile</h2>
                <p className="text-sm"><strong>Email:</strong> {results?.user?.email}</p>
                <p className="text-sm"><strong>Name:</strong> {results?.user?.name}</p>
            </div>

            {results?.results.map((result) => {
                const questions = result.questions || [];
                const correctAnswers = result.correctAnswers || 0;
                const totalQuestions = result.totalQuestions;
                const incorrectAnswers = totalQuestions - correctAnswers;
                const percentage = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(2) : 0;
                //const questions = submission.questions || [];   
                const doughnutData = {
                    labels: ['Correct', 'Incorrect'],
                    datasets: [{
                        data: [correctAnswers, incorrectAnswers],
                        backgroundColor: ['#4CAF50', '#FF6384'],
                        hoverBackgroundColor: ['#45A049', '#FF6384'],
                    }]
                };

                return (
                    <div key={result._id} className="mb-10 border rounded-lg overflow-hidden shadow-md">
                        <header className="bg-blue-800 text-white p-4 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold">Exam: {result.exam?.name}</h2>
                                <p className="text-sm">Submitted on: {new Date(result.submittedAt).toLocaleString()}</p>
                            </div>
                            <button
                                onClick={() => downloadTableAsPDF(result._id)}
                                title="Download as PDF"
                                className="text-white hover:text-blue-300 text-xl"
                            >
                                <FaDownload />
                            </button>
                        </header>

                        <div id={`printable-${result._id}`} className="bg-white p-6">
                            <div className="mb-4">
                                <h3 className="text-lg font-semibold">Student Details</h3>
                                <p><strong>Name:</strong> {results?.user?.name}</p>
                                <p><strong>Email:</strong> {results?.user?.email}</p>
                            </div>

                            <div className="flex items-center justify-between mt-4 mb-6">
                                <div>
                                    <h2 className="text-lg font-semibold">Overall Score</h2>
                                    <p className="text-3xl font-bold">{percentage}%</p>
                                    <p className="text-sm mt-1">
                                        Grade: {percentage >= 90 ? 'A' : percentage >= 75 ? 'B' : percentage >= 50 ? 'C' : percentage >= 36 ? 'D' : 'Fail'}
                                    </p>
                                </div>
                                <div className="w-48 h-48">
                                    <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                                </div>
                            </div>

                            {/* Question Table */}
                            <div className="mt-6 overflow-x-auto">
                                {/* <h3 className="text-lg font-semibold mb-2">Question-wise Analysis</h3>
                                <table className="w-full border shadow-sm text-sm">
                                    <thead className="bg-gray-100 text-left">
                                        <tr>
                                            <th className="p-2 border">Sl No</th>
                                            <th className="p-2 border">Question</th>
                                            <th className="p-2 border">Your Answer</th>
                                            <th className="p-2 border">Correct Answer</th>
                                            <th className="p-2 border">Status</th>
                                        </tr>
                                    </thead> */}

                                    {/* <tbody>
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
                                </table> */}
                            </div>
                        
                            {/* Summary */}
                            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                                <h3 className="text-lg font-semibold">Summary</h3>
                                <p className="text-sm text-gray-700">Performance shows {percentage >= 35 ? 'a good understanding' : 'a need for improvement'}. Keep practicing!</p>
                            </div>
                        </div>
                    </div>
                );
                //console.log("questions",question);
            })}

            <GoBackButton />
        </div>
    );
};

export default StudentResult;
