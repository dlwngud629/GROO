import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const MyCommunityPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"posts" | "comments">("posts");

  // 임시 데이터 (추후 API 연결)
  const myPosts = [
    { id: 1, title: "제목", content: "작성 날짜", isNew: true },
    { id: 2, title: "제목", content: "작성 날짜", isNew: false },
    { id: 3, title: "제목", content: "작성 날짜", isNew: false },
  ];

  const myComments = [
    { id: 1, title: "제목", content: "작성 날짜", isNew: false },
    { id: 2, title: "제목", content: "작성 날짜", isNew: false },
  ];

  return (
    <div className="min-h-screen bg-white font-nanum max-w-[450px] mx-auto">
      {/* 헤더 */}
      <div className="p-5 flex items-center">
        <button onClick={() => navigate(-1)}>
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>

      {/* 탭 버튼 */}
      <div className="px-5">
        <div className="flex gap-5 border-b">
          <button
            onClick={() => setActiveTab("posts")}
            className={`pb-2 px-2 font-medium transition-colors ${
              activeTab === "posts"
                ? "text-[#333] border-b-2 border-[#333]"
                : "text-gray-400"
            }`}
          >
            작성한 글
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={`pb-2 px-2 font-medium transition-colors ${
              activeTab === "comments"
                ? "text-[#333] border-b-2 border-[#333]"
                : "text-gray-400"
            }`}
          >
            작성한 댓글
          </button>
        </div>
      </div>

      {/* 리스트 */}
      <div className="p-5">
        {activeTab === "posts" && (
          <div className="space-y-3">
            {myPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50"
                onClick={() => navigate(`/boards/${post.id}`)}
              >
                <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{post.title}</span>
                    {post.isNew && (
                      <span className="text-xs text-white bg-red-500 px-2 py-0.5 rounded">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{post.content}</p>
                </div>
                <button className="text-gray-400">+</button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "comments" && (
          <div className="space-y-3">
            {myComments.map((comment) => (
              <div
                key={comment.id}
                className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50"
              >
                <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{comment.title}</span>
                  </div>
                  <p className="text-sm text-gray-500">{comment.content}</p>
                </div>
                <button className="text-gray-400">+</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCommunityPage;
