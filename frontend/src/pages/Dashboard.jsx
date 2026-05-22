import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'framer-motion'; // <-- NEW: Framer Motion

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [error, setError] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ title: '', description: '', status: '', priority: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await API.get('/tasks');
                setTasks(response.data);
            } catch (err) {
                if (err.response?.status === 401) handleLogout();
            }
        };
        if (!localStorage.getItem('token')) navigate('/');
        else fetchTasks();
    }, [navigate]);

    const addTask = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        try {
            const response = await API.post('/tasks', { title, description, priority, status: 'To Do' });
            setTasks([...tasks, response.data]);
            setTitle(''); setDescription(''); setPriority('Medium'); setIsAdding(false); setError('');
        } catch (err) { setError('Failed to add task.'); }
    };

    const saveEdit = async (id) => {
        try {
            const response = await API.put(`/tasks/${id}`, editForm);
            setTasks(tasks.map(t => t._id === id ? response.data : t));
            setEditingId(null);
        } catch (err) { console.error('Failed to save edit'); }
    };

    const deleteTask = async (id) => {
        try {
            await API.delete(`/tasks/${id}`);
            setTasks(tasks.filter((task) => task._id !== id));
        } catch (err) { console.error('Failed to delete task'); }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;
        if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) return;

        const draggedTask = tasks.find(t => t._id === draggableId);
        const newStatus = destination.droppableId;

        const updatedTasks = tasks.map(t => t._id === draggableId ? { ...t, status: newStatus } : t);
        setTasks(updatedTasks);

        try {
            await API.put(`/tasks/${draggableId}`, { ...draggedTask, status: newStatus });
        } catch (err) { setTasks(tasks); }
    };

    const getPriorityBadge = (level) => {
        if (level === 'High') return 'bg-red-100/80 text-red-700 border-red-200';
        if (level === 'Medium') return 'bg-amber-100/80 text-amber-700 border-amber-200';
        return 'bg-emerald-100/80 text-emerald-700 border-emerald-200';
    };

    const doneTasksCount = tasks.filter(t => t.status === 'Done').length;
    const progress = tasks.length === 0 ? 0 : Math.round((doneTasksCount / tasks.length) * 100);

    // --- Animation Variants ---
    const containerVariants = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.15 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 font-sans text-slate-800 pb-12 overflow-x-hidden">
            
            {/* Top Navigation - Animates down on load */}
            <motion.div 
                initial={{ y: -100 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="bg-white/60 backdrop-blur-md border-b border-white/50 sticky top-0 z-30 shadow-sm"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-[72px]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/30">✓</div>
                        <h1 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700 tracking-tight">TaskSync<span className="font-light text-indigo-400">Pro</span></h1>
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="hidden sm:flex flex-col items-end">
                            <div className="flex items-center gap-3"><span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Master Progress</span><span className="text-sm font-black text-indigo-600">{progress}%</span></div>
                            <div className="w-40 h-2 bg-slate-200/50 rounded-full overflow-hidden mt-1"><motion.div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, ease: "easeOut" }}></motion.div></div>
                        </div>
                        <button onClick={handleLogout} className="text-sm font-bold text-slate-500 hover:text-red-500 transition-colors">Log out</button>
                    </div>
                </div>
            </motion.div>

            <motion.div 
                variants={containerVariants} initial="hidden" animate="show"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10"
            >
                {/* Header & Add Button */}
                <motion.div variants={itemVariants} className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Your Workspace</h2>
                        <p className="text-slate-500 font-medium mt-1">Organize your workflow. Drag and drop tasks to update their status.</p>
                    </div>
                    <motion.button 
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setIsAdding(!isAdding)} 
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-md ${isAdding ? 'bg-white text-slate-600 border border-slate-200' : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-indigo-500/30 border border-transparent'}`}
                    >
                        {isAdding ? '✕ Close form' : '＋ Add new task'}
                    </motion.button>
                </motion.div>

                {/* Smooth Expansion for the Form */}
                <AnimatePresence>
                    {isAdding && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0, scale: 0.95 }} animate={{ opacity: 1, height: "auto", scale: 1 }} exit={{ opacity: 0, height: 0, scale: 0.95 }} transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-white mb-10">
                                <form onSubmit={addTask} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <input type="text" required placeholder="What needs to be done?" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-5 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none" />
                                        <input type="text" placeholder="Add some details... (Optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-5 py-3.5 bg-white/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none" />
                                    </div>
                                    <div className="flex justify-between items-center bg-white/40 p-3 rounded-2xl border border-white/60">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-slate-500">Priority:</span>
                                            <div className="flex bg-white rounded-xl shadow-sm border border-slate-100 p-1">
                                                {['Low', 'Medium', 'High'].map(level => (
                                                    <button key={level} type="button" onClick={() => setPriority(level)} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-colors ${priority === level ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>{level}</button>
                                                ))}
                                            </div>
                                        </div>
                                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="submit" className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black shadow-lg">Create Task →</motion.button>
                                    </div>
                                </form>
                                {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <DragDropContext onDragEnd={onDragEnd}>
                    <motion.div variants={containerVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {['To Do', 'In Progress', 'Done'].map((colStatus) => {
                            const columnTasks = tasks.filter(t => t.status === colStatus);
                            
                            return (
                                <Droppable key={colStatus} droppableId={colStatus}>
                                    {(provided, snapshot) => (
                                        <motion.div 
                                            variants={itemVariants}
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={`bg-slate-100/40 backdrop-blur-sm rounded-3xl p-5 border shadow-sm flex flex-col h-full min-h-[550px] transition-colors duration-200 ${snapshot.isDraggingOver ? 'bg-indigo-50/60 border-indigo-200' : 'border-white'} ${colStatus === 'To Do' ? 'border-t-4 border-t-indigo-400' : colStatus === 'In Progress' ? 'border-t-4 border-t-blue-400' : 'border-t-4 border-t-emerald-400'}`}
                                        >
                                            <div className="flex justify-between items-center mb-6 px-2">
                                                <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
                                                    {colStatus === 'To Do' && '🎯'} {colStatus === 'In Progress' && '⏳'} {colStatus === 'Done' && '🎉'} {colStatus}
                                                </h3>
                                                <motion.div key={columnTasks.length} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white shadow-sm border border-slate-200 text-slate-600 text-sm font-black w-8 h-8 flex items-center justify-center rounded-full">{columnTasks.length}</motion.div>
                                            </div>

                                            <div className="space-y-4 flex-1">
                                                <AnimatePresence>
                                                    {columnTasks.map((task, index) => (
                                                        <Draggable key={task._id} draggableId={task._id} index={index}>
                                                            {(provided, snapshot) => (
                                                                <motion.div 
                                                                    layout
                                                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                    style={{ ...provided.draggableProps.style }}
                                                                    className={`group bg-white p-5 rounded-2xl border transition-all duration-300 relative ${snapshot.isDragging ? 'shadow-2xl scale-105 border-indigo-400 z-50 ring-4 ring-indigo-500/20' : 'shadow-sm border-slate-100 hover:shadow-xl hover:-translate-y-1'}`}
                                                                >
                                                                    <div className={`absolute top-6 left-4 w-2 h-2 rounded-full ${task.status === 'Done' ? 'bg-emerald-500' : task.status === 'In Progress' ? 'bg-blue-500' : 'bg-indigo-400'}`}></div>

                                                                    {editingId === task._id ? (
                                                                        <div className="space-y-3 pl-4">
                                                                            <input type="text" value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})} className="w-full px-3 py-2 text-sm font-bold border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"/>
                                                                            <textarea value={editForm.description} onChange={(e) => setEditForm({...editForm, description: e.target.value})} className="w-full px-3 py-2 text-sm border rounded-lg outline-none" placeholder="Description..."/>
                                                                            <div className="flex gap-2">
                                                                                <button onClick={() => saveEdit(task._id)} className="text-xs font-bold text-white bg-emerald-500 px-4 py-2 rounded-lg hover:bg-emerald-600">Save</button>
                                                                                <button onClick={() => setEditingId(null)} className="text-xs font-bold text-slate-600 bg-slate-100 px-4 py-2 rounded-lg">Cancel</button>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="pl-4">
                                                                            <h4 className={`font-extrabold text-[15px] leading-tight mb-2 pr-8 ${task.status === 'Done' ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</h4>
                                                                            {task.description && <p className="text-sm text-slate-500 line-clamp-2 mb-4 font-medium">{task.description}</p>}
                                                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                                                                                <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold border ${getPriorityBadge(task.priority)}`}>{task.priority}</span>
                                                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-sm border border-slate-100 rounded-lg p-0.5 absolute right-4 top-4">
                                                                                    <button onClick={() => { setEditingId(task._id); setEditForm(task); }} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md">✏️</button>
                                                                                    <button onClick={() => deleteTask(task._id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-md">🗑️</button>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </motion.div>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                </AnimatePresence>
                                                {provided.placeholder}
                                            </div>
                                        </motion.div>
                                    )}
                                </Droppable>
                            );
                        })}
                    </motion.div>
                </DragDropContext>
            </motion.div>
        </div>
    );
};

export default Dashboard;