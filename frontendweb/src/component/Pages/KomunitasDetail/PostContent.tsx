// Di PostContent.tsx
interface PostImage {
    id: number;
    image_url: string; // Ubah dari 'url' menjadi 'image_url'
    image_thumbnail_url?: string;
    image_order?: number;
}

interface PostContentProps {
    title: string;
    content: string;
    images: PostImage[];
}

const PostContent: React.FC<PostContentProps> = ({ title, content, images }) => {
    return (
        <>
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                    {title}
                </h1>
                <div className="text-gray-800 whitespace-pre-line leading-relaxed text-lg">
                    {content}
                </div>
            </div>

            {images && images.length > 0 && (
                <div className="mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {images.map((image) => (
                            <div key={image.id} className="rounded-lg overflow-hidden border border-gray-200">
                                <img
                                    src={image.image_url} // Ubah dari image.url menjadi image.image_url
                                    alt={'Post image'}
                                    className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};

export default PostContent;