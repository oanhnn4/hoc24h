import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { signInWithGoogle, signOut } from "./auth";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);

  // 🔐 AUTH
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // ➕ THÊM DỮ LIỆU (TEST)
  const addQuestion = async () => {
    const { error } = await supabase.from("questions").insert([
      {
        content: "AI là gì?",
        answer: "Trí tuệ nhân tạo",
        level: "easy",
      },
    ]);

    if (error) alert("Lỗi thêm dữ liệu");
    else {
      alert("Thêm thành công");
      fetchQuestions();
    }
  };

  // 📥 LẤY DỮ LIỆU
  const fetchQuestions = async () => {
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setQuestions(data || []);
  };

  // 🔄 LOAD DỮ LIỆU BAN ĐẦU
  useEffect(() => {
    fetchQuestions();
  }, []);

  // ⚡ REALTIME
  useEffect(() => {
    const channel = supabase
      .channel("realtime-questions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "questions" },
        () => {
          fetchQuestions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ⏳ LOADING
  if (loading) return <div className="p-10">Đang tải...</div>;

  return (
    <div className="p-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">🚀 Hệ thống ôn thi Tin học</h1>

      {/* AUTH */}
      {!user ? (
        <button
          onClick={signInWithGoogle}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Đăng nhập Google
        </button>
      ) : (
        <div className="mb-6">
          <p className="mb-2">👋 Xin chào: {user.email}</p>
          <button
            onClick={signOut}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Đăng xuất
          </button>
        </div>
      )}

      {/* BUTTON THÊM */}
      {user && (
        <button
          onClick={addQuestion}
          className="bg-green-600 text-white px-4 py-2 rounded mb-6"
        >
          ➕ Thêm câu hỏi test
        </button>
      )}

      {/* DANH SÁCH */}
      <div>
        <h2 className="text-xl font-semibold mb-3">📚 Danh sách câu hỏi</h2>

        {questions.length === 0 && <p>Chưa có dữ liệu</p>}

        {questions.map((q) => (
          <div
            key={q.id}
            className="border p-3 rounded mb-2 shadow-sm"
          >
            <p><b>Câu hỏi:</b> {q.content}</p>
            <p><b>Đáp án:</b> {q.answer}</p>
            <p><b>Mức độ:</b> {q.level}</p>
          </div>
        ))}
      </div>
    </div>
  );
}