import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import AdminLayout1 from "./AdminLayout1";

const QuizGenerator1 = () => {
    const location = useLocation();
    
    // Initial data from navigation state
    const { 
        selectedIds = [], 
        prefillTechnology = "", 
        prefillDifficulty = "" 
    } = location.state || {};

    // State Management
    const [questions, setQuestions] = useState([]);
    const [technologies, setTechnologies] = useState([]);
    const [selectedTechnology, setSelectedTechnology] = useState(prefillTechnology);
    const [selectedDifficulty, setSelectedDifficulty] = useState(prefillDifficulty);
    const [quizName, setQuizName] = useState("");
    const [status, setStatus] = useState({ message: "", type: "" }); // { message, type: 'success' | 'error' }
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        const initializeData = async () => {
            try {
                const res = await axios.get("http://localhost:8080/api/questions/getAllQuestions");
                const allQs = res.data;

                // Set Tech dropdown options
                setTechnologies([...new Set(allQs.map(q => q.technology))].filter(Boolean));

                // Handle pre-selected questions
                if (selectedIds.length > 0) {
                    const filtered = allQs.filter(q => selectedIds.includes(q.id));
                    setQuestions(filtered);
                    if (filtered.length > 0) {
                        setQuizName(`${filtered[0].technology} ${filtered[0].difficultyLevel} Quiz`);
                    }
                }
            } catch (err) {
                setStatus({ message: "Failed to initialize data.", type: "error" });
            }
        };
        initializeData();
    }, [selectedIds]);

    const handleGenerateQuiz = async () => {
        if (!selectedTechnology || !selectedDifficulty || !quizName) {
            setStatus({ message: "Please fill in all quiz details.", type: "error" });
            return;
        }

        setIsGenerating(true);
        setStatus({ message: "", type: "" });

        const payload = {
            quizName,
            technology: selectedTechnology,
            difficultyLevel: selectedDifficulty,
            quizQuestions: questions.map(q => ({ question: { id: q.id } })),
            duration: 20
        };

        try {
            const res = await axios.post("http://localhost:8080/api/quizzes/createOrUpdate", payload);
            setStatus({ 
                message: res.data.message || `Quiz "${quizName}" deployed successfully!`, 
                type: "success" 
            });
        } catch (err) {
            setStatus({ 
                message: err.response?.data?.message || "Failed to process quiz request.", 
                type: "error" 
            });
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <AdminLayout1 activeLink="generate-quiz">
            <div className="max-w-6xl mx-auto p-4 md:p-8">
                {/* --- HEADER --- */}
                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Generate Assessment</h1>
                    <p className="text-slate-500 mt-2">Finalize your quiz settings and review selected questions.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* --- LEFT: CONFIGURATION FORM --- */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                                Quiz Configuration
                            </h2>
                            
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Assessment Title</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-slate-50 focus:bg-white"
                                        placeholder="e.g. Java Spring Boot Intermediate"
                                        value={quizName}
                                        onChange={(e) => setQuizName(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Technology</label>
                                        <select 
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={selectedTechnology}
                                            onChange={(e) => setSelectedTechnology(e.target.value)}
                                        >
                                            <option value="">Select Category</option>
                                            {technologies.map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Difficulty</label>
                                        <select 
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={selectedDifficulty}
                                            onChange={(e) => setSelectedDifficulty(e.target.value)}
                                        >
                                            <option value="">Select Level</option>
                                            {["basic", "intermediate", "advanced"].map(lv => (
                                                <option key={lv} value={lv}>{lv.toUpperCase()}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={handleGenerateQuiz}
                                disabled={isGenerating}
                                className="w-full mt-10 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                            >
                                {isGenerating ? "Processing..." : "🚀 Deploy Quiz"}
                            </button>
                        </div>
                    </div>

                    {/* --- RIGHT: SUMMARY & FEEDBACK --- */}
                    <div className="space-y-6">
                        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
                            <h2 className="text-lg font-bold mb-4">Quiz Summary</h2>
                            <div className="space-y-3 text-sm border-b border-slate-700 pb-4 mb-4">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Questions selected:</span>
                                    <span className="font-mono text-blue-400 font-bold">{questions.length}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Estimated time:</span>
                                    <span className="font-mono text-blue-400 font-bold">{questions.length * 2} Mins</span>
                                </div>
                            </div>
                            
                            {status.message && (
                                <div className={`p-4 rounded-xl text-xs leading-relaxed animate-pulse ${status.type === 'error' ? 'bg-red-500/20 text-red-300 border border-red-500/50' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'}`}>
                                    {status.type === 'error' ? '❌' : '✅'} {status.message}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- BOTTOM: QUESTION PREVIEW TABLE --- */}
                {questions.length > 0 && (
                    <div className="mt-12 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 bg-slate-50 border-b border-slate-200">
                            <h3 className="text-lg font-bold text-slate-800">Included Questions Preview</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
                                    <tr>
                                        <th className="px-6 py-4 w-16">ID</th>
                                        <th className="px-6 py-4">Question Content</th>
                                        <th className="px-6 py-4 text-center">Type</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {questions.map((q, idx) => (
                                        <tr key={q.id} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="px-6 py-4 text-slate-400 font-mono">#{q.id}</td>
                                            <td className="px-6 py-4 font-medium text-slate-700">{q.questionText}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-[10px] uppercase font-bold">
                                                    {q.difficultyLevel}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout1>
    );
};

export default QuizGenerator1;