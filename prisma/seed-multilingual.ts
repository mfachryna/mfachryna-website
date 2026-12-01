import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
	console.error('DATABASE_URL environment variable is not set');
	process.exit(1);
}

const adapter = new PrismaPg({ connectionString: DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function i18n(en: string, id: string, ja: string, ar: string): string {
	return JSON.stringify({ en, id, ja, ar });
}

async function main() {
	console.log('🚀 Starting DB-driven multilingual seeding...');

	// 1. Seed Languages
	console.log('📦 Seeding languages table...');
	const languages = [
		{
			code: 'en',
			name: 'English',
			nativeName: 'English',
			flag: '🇬🇧',
			direction: 'ltr',
			isEnabled: true,
			isDefault: true,
			order: 1
		},
		{
			code: 'id',
			name: 'Indonesian',
			nativeName: 'Bahasa Indonesia',
			flag: '🇮🇩',
			direction: 'ltr',
			isEnabled: true,
			isDefault: false,
			order: 2
		},
		{
			code: 'ja',
			name: 'Japanese',
			nativeName: '日本語',
			flag: '🇯🇵',
			direction: 'ltr',
			isEnabled: true,
			isDefault: false,
			order: 3
		},
		{
			code: 'ar',
			name: 'Arabic',
			nativeName: 'العربية',
			flag: '🇸🇦',
			direction: 'rtl',
			isEnabled: true,
			isDefault: false,
			order: 4
		}
	];

	for (const lang of languages) {
		await prisma.language.upsert({
			where: { code: lang.code },
			update: lang,
			create: lang
		});
	}

	// 2. Seed Initial Site Settings
	console.log('📦 Seeding site settings (Resume URL & Socials)...');
	const settings = [
		{
			key: 'resume_url',
			value: process.env.RESUME_URL || 'https://drive.google.com/file/d/1exampleResumeUrl/view',
			label: 'Resume URL',
			category: 'resume',
			description: 'Public link to your CV / Resume document (Google Drive, Cloudinary, or PDF URL)'
		},
		{
			key: 'github_url',
			value: 'https://github.com/mfachryna',
			label: 'GitHub Profile',
			category: 'social',
			description: 'Link to your GitHub profile'
		},
		{
			key: 'linkedin_url',
			value: 'https://www.linkedin.com/in/mfachryna',
			label: 'LinkedIn Profile',
			category: 'social',
			description: 'Link to your LinkedIn profile'
		},
		{
			key: 'instagram_url',
			value: 'https://instagram.com/mfachryna',
			label: 'Instagram Profile',
			category: 'social',
			description: 'Link to your Instagram profile'
		},
		{
			key: 'steam_url',
			value: 'https://steamcommunity.com/id/Croazt18/',
			label: 'Steam Profile',
			category: 'social',
			description: 'Link to your Steam profile'
		},
		{
			key: 'contact_email',
			value: 'mfachryna@gmail.com',
			label: 'Contact Email',
			category: 'general',
			description: 'Primary contact email displayed on portfolio'
		}
	];

	for (const setting of settings) {
		await prisma.setting.upsert({
			where: { key: setting.key },
			update: {
				label: setting.label,
				category: setting.category,
				description: setting.description
			},
			create: setting
		});
	}

	// 3. Enrich Live Experiences
	console.log('💼 Enriching 6 live Experiences from DB...');
	const experienceTranslations: Record<number, any> = {
		1: {
			title: i18n(
				'Officer Development Program IT',
				'Officer Development Program IT',
				'ITオフィサー育成プログラム',
				'برنامج تطوير مسؤولي تقنية المعلومات'
			),
			role: i18n('Trainee', 'Trainee', '研修生', 'متدرب'),
			description: i18n(
				'Comprehensive training program preparing IT leaders in Islamic Banking operations, compliance, core systems, and software engineering.',
				'Program pelatihan komprehensif untuk mempersiapkan calon pemimpin IT dalam operasional perbankan syariah, kepatuhan, core systems, dan rekayasa perangkat lunak.',
				'イスラム銀行の業務、コンプライアンス、基幹システム、ソフトウェアエンジニアリングにおけるITリーダーを育成する包括的なトレーニングプログラム。',
				'برنامج تدريبي شامل لإعداد قادة تكنولوجيا المعلومات في عمليات الصيرفة الإسلامية والامتثال والأنظمة الأساسية وهندسة البرمجيات.'
			),
			content: i18n(
				'Learning about banking operation, corporate finance, leadership and technical enterprise architecture.',
				'Mempelajari operasional perbankan, keuangan korporasi, kepemimpinan, dan arsitektur teknis enterprise.',
				'銀行業務、企業財務、リーダーシップ、エンタープライズ技術アーキテクチャについて学びます。',
				'التعرف على العمليات المصرفية وتمويل الشركات والقيادة والهندسة التقنية للمؤسسات.'
			),
			highlights: [
				i18n(
					'Training in banking operations and corporate finance',
					'Pelatihan intensif operasional perbankan dan keuangan korporasi',
					'銀行業務および企業財務に関する研修',
					'تدريب في العمليات المصرفية وتمويل الشركات'
				),
				i18n(
					'Developing leadership skills through structured enterprise programs',
					'Mengembangkan keterampilan kepemimpinan melalui program terstruktur',
					'体系的なプログラムを通じたリーダーシップスキルの開発',
					'تطوير المهارات القيادية من خلال برامج المؤسسات المنظمة'
				),
				i18n(
					'Mastering Islamic banking principles, SNAP, and secure core integrations',
					'Mendalami prinsip perbankan syariah, SNAP, dan integrasi core yang aman',
					'イスラム銀行の原則、SNAP、安全な基幹連携の習得',
					'إتقان مبادئ الصيرفة الإسلامية والتكاملات المصرفية الآمنة'
				)
			]
		},
		2: {
			title: i18n(
				'Software Engineer',
				'Software Engineer',
				'ソフトウェアエンジニア',
				'مهندس برمجيات'
			),
			role: i18n('Backend', 'Backend', 'バックエンド', 'مطور خلفي'),
			description: i18n(
				'Designed, developed, and maintained robust backend services, RESTful APIs, and microservices for high-traffic client platforms.',
				'Merancang, mengembangkan, dan memelihara backend services, RESTful API, dan arsitektur microservices untuk platform klien dengan traffic tinggi.',
				'高トラフィックのクライアントプラットフォーム向けに、堅牢なバックエンドサービス、RESTful API、マイクロサービスを設計、開発、保守。',
				'تصميم وتطوير وصيانة خدمات الواجهة الخلفية القوية وواجهات برمجة التطبيقات RESTful والخدمات المصغرة.'
			),
			content: i18n(
				'Building scalable architectures using Laravel, PHP, MySQL, and PostgreSQL, focusing on database optimization and API performance.',
				'Membangun arsitektur terukur menggunakan Laravel, PHP, MySQL, dan PostgreSQL, dengan fokus pada optimasi database dan performa API.',
				'Laravel、PHP、MySQL、PostgreSQLを使用したスケーラブルなアーキテクチャの構築。データベースの最適化とAPIパフォーマンスに重点。',
				'بناء معماريات قابلة للتوسع باستخدام Laravel و PHP و MySQL و PostgreSQL مع التركيز على تحسين قواعد البيانات.'
			),
			highlights: [
				i18n(
					'Engineered high-performance REST APIs serving thousands of active users',
					'Mengembangkan REST API berkinerja tinggi yang melayani ribuan pengguna aktif',
					'数千人のアクティブユーザーにサービスを提供する高パフォーマンスREST APIの開発',
					'هندسة واجهات برمجة تطبيقات REST عالية الأداء تخدم آلاف المستخدمين النشطين'
				),
				i18n(
					'Optimized complex SQL queries reducing database response latency',
					'Mengoptimalkan query SQL kompleks untuk memangkas latensi database',
					'複雑なSQLクエリの最適化により、データベースの応答レイテンシを削減',
					'تحسين استعلامات SQL المعقدة مما يقلل من زمن استجابة قاعدة البيانات'
				),
				i18n(
					'Collaborated in Agile sprints with cross-functional product teams',
					'Berkolaborasi dalam sprint Agile bersama tim produk lintas fungsi',
					'クロスファンクショナルな製品チームとのアジャイルスプリントでの協業',
					'التعاون في دورات Agile مع فرق المنتجات متعددة الوظائف'
				)
			]
		},
		3: {
			title: i18n(
				'Software Engineer Intern',
				'Software Engineer Intern',
				'ソフトウェアエンジニアインターン',
				'متدرب هندسة برمجيات'
			),
			role: i18n('Backend Intern', 'Backend Intern', 'バックエンドインターン', 'متدرب واجهة خلفية'),
			description: i18n(
				'Contributed to client web development projects, bug resolution, and API integrations under senior engineering mentorship.',
				'Berkontribusi dalam proyek pengembangan web klien, penyelesaian bug, dan integrasi API di bawah bimbingan engineer senior.',
				'シニアエンジニアの指導の下、クライアントのWeb開発プロジェクト、バグ解決、API連携に貢献。',
				'المساهمة في مشاريع تطوير الويب للعملاء وحل المشكلات والتكاملات البرمجية.'
			),
			content: i18n(
				'Gained hands-on experience in production backend workflows, Git collaboration, and automated testing.',
				'Memperoleh pengalaman langsung dalam alur kerja backend produksi, kolaborasi Git, dan pengujian otomatis.',
				'本番バックエンドのワークフロー、Gitコラボレーション、自動テストの実践的な経験を獲得。',
				'اكتساب خبرة عملية في تدفقات عمل الواجهة الخلفية للإنتاج واختبارات الأتمتة.'
			),
			highlights: [
				i18n(
					'Assisted in developing modular backend features for commercial web apps',
					'Membantu pengembangan modul backend untuk aplikasi web komersial',
					'商用Webアプリケーション向けのモジュール式バックエンド機能の開発支援',
					'المساعدة في تطوير ميزات الواجهة الخلفية للتطبيقات التجارية'
				),
				i18n(
					'Refactored legacy endpoints improving overall code readability',
					'Melakukan refactoring endpoint lawas untuk meningkatkan keterbacaan kode',
					'レガシーエンドポイントのリファクタリングによりコードの可読性を向上',
					'إعادة هيكلة التعليمات البرمجية القديمة لتحسين سهولة القراءة'
				)
			]
		},
		4: {
			title: i18n(
				'Laboratory Assistant',
				'Asisten Laboratorium',
				'研究室アシスタント',
				'مساعد مختبر'
			),
			role: i18n('Teaching Assistant', 'Teaching Assistant', 'ティーチングアシスタント', 'مساعد تدريس'),
			description: i18n(
				'Guided undergraduate students in fundamental computer science, data structures, algorithms, and practical programming labs.',
				'Membimbing mahasiswa dalam mata kuliah dasar ilmu komputer, struktur data, algoritma, dan praktikum pemrograman.',
				'学部生を対象に、基礎コンピュータサイエンス、データ構造、アルゴリズム、実践的なプログラミング実験を指導。',
				'إرشاد الطلاب الجامعيين في أساسيات علوم الكمبيوتر وهياكل البيانات والخوارزميات ومختبرات البرمجة.'
			),
			content: i18n(
				'Mentored over 100+ students, evaluated coding assignments, and conducted practical lab examination sessions.',
				'Mementori lebih dari 100+ mahasiswa, mengevaluasi tugas koding, dan menyelenggarakan sesi ujian praktikum.',
				'100人以上の学生を指導し、コーディング課題を評価し、実践的な実験試験セッションを実施。',
				'توجيه أكثر من 100 طالب وتقييم مهام البرمجة وإجراء جلسات الاختبارات العملية.'
			),
			highlights: [
				i18n(
					'Mentored students in C++, Java, and algorithms fundamentals',
					'Membimbing mahasiswa dalam fundamental C++, Java, dan algoritma',
					'C++、Java、およびアルゴリズムの基礎について学生を指導',
					'توجيه الطلاب في أساسيات C++ و Java والخوارزميات'
				),
				i18n(
					'Conducted hands-on lab sessions and live code reviews',
					'Menyelenggarakan sesi praktikum langsung dan review kode interaktif',
					'実践的な実験セッションとライブコードレビューを実施',
					'إجراء جلسات مختبرية عملية ومراجعات مباشرة للتعليمات البرمجية'
				)
			]
		},
		5: {
			title: i18n(
				'Software Engineer',
				'Software Engineer',
				'ソフトウェアエンジニア',
				'مهندس برمجيات'
			),
			role: i18n('Backend Engineer', 'Backend Engineer', 'バックエンドエンジニア', 'مهندس واجهة خلفية'),
			description: i18n(
				'Developing and maintaining digital banking backend microservices, high-reliability transaction services, and secure SNAP payment integrations.',
				'Mengembangkan dan memelihara microservices backend perbankan digital, layanan transaksi berkeandalan tinggi, dan integrasi pembayaran SNAP yang aman.',
				'デジタルバンキングのバックエンドマイクロサービス、高信頼性トランザクションサービス、安全なSNAP決済連携の開発および保守。',
				'تطوير وصيانة الخدمات المصغرة للخدمات المصرفية الرقمية والخدمات المالية الموثوقة.'
			),
			content: i18n(
				'Working on Java/Spring Boot microservices, Kafka event streams, Redis distributed caching, and zero-trust security architecture.',
				'Mengerjakan microservices Java/Spring Boot, event streaming Kafka, distributed cache Redis, dan arsitektur keamanan zero-trust.',
				'Java/Spring Bootマイクロサービス、Kafkaイベントストリーム、Redis分散キャッシュ、ゼロトラストセキュリティアーキテクチャを担当。',
				'العمل على الخدمات المصغرة المبنية بـ Java/Spring Boot وتدفقات Kafka والأمان المصرفي.'
			),
			highlights: [
				i18n(
					'Built scalable microservices handling secure banking transactions',
					'Membangun microservices tangguh yang menangani transaksi perbankan aman',
					'安全な銀行取引を処理するスケーラブルなマイクロサービスの構築',
					'بناء خدمات مصغرة قابلة للتوسع تتعامل مع المعاملات المصرفية الآمنة'
				),
				i18n(
					'Engineered resilient RPC integrations with circuit breakers and fallback mechanisms',
					'Merancang integrasi RPC tangguh dengan circuit breaker dan mekanisme fallback',
					'サーキットブレーカーとフォールバックメカニズムを備えた耐障害性の高いRPC連携を設計',
					'تصميم تكاملات RPC مرنة مع آليات الحماية والتراجع'
				),
				i18n(
					'Enforced strict security protocols, token authentication, and ISO20022/SNAP standards',
					'Menerapkan protokol keamanan ketat, autentikasi token, serta standar ISO20022/SNAP',
					'厳格なセキュリティプロトコル、トークン認証、ISO20022/SNAP標準の遵守',
					'تطبيق بروتوكولات الأمان الصارمة ومعايير الدفع الحديثة'
				)
			]
		},
		6: {
			title: i18n(
				'Senior Software Engineer',
				'Senior Software Engineer',
				'シニアソフトウェアエンジニア',
				'كبير مهندسي البرمجيات'
			),
			role: i18n('Full Stack & Systems Architect', 'Full Stack & Systems Architect', 'フルスタック＆システムアーキテクト', 'مهندس نظم متكاملة'),
			description: i18n(
				'Leading technical architecture, engineering AI software factory pipelines, and building resilient distributed systems.',
				'Memimpin arsitektur teknis, merekayasa pipeline AI software factory, dan membangun sistem terdistribusi yang tangguh.',
				'技術アーキテクチャをリードし、AIソフトウェアファクトリーパイプラインを設計し、耐障害性の高い分散システムを構築。',
				'قيادة الهندسة المعمارية التقنية وبناء أنظمة موزعة متطورة.'
			),
			content: i18n(
				'Focusing on high-throughput backend services, deterministic AI agent guardrails, and cloud-native scalable infrastructure.',
				'Fokus pada layanan backend throughput tinggi, guardrails agent AI deterministik, dan infrastruktur cloud-native yang terukur.',
				'高スループットのバックエンドサービス、決定論的AIエージェントのガードレール、クラウドネイティブなスケーラブルインフラストラクチャに注力。',
				'التركيز على خدمات الواجهة الخلفية ذات الأداء العالي وحواجز حماية الذكاء الاصطناعي.'
			),
			highlights: [
				i18n(
					'Architected resilient dual-layer AI gateway and software factory automation',
					'Merancang gateway AI dual-layer yang tangguh dan otomatisasi software factory',
					'耐障害性の高いデュアルレイヤーAIゲートウェイとソフトウェアファクトリーの自動化を設計',
					'تصميم بوابات الذكاء الاصطناعي ذات الطبقات المزدوجة والأتمتة'
				),
				i18n(
					'Mentored junior engineers and spearheaded automated testing standards',
					'Membimbing engineer junior dan mempelopori standar pengujian otomatis',
					'ジュニアエンジニアの指導と自動テスト標準の推進',
					'توجيه المهندسين الشباب وقيادة معايير الاختبارات الآلية'
				)
			]
		}
	};

	for (const [idStr, data] of Object.entries(experienceTranslations)) {
		const id = Number(idStr);
		await prisma.experience.update({
			where: { id },
			data: {
				title: data.title,
				role: data.role,
				description: data.description,
				content: data.content,
				highlights: data.highlights
			}
		});
	}

	// 4. Enrich Live Projects
	console.log('🚀 Enriching 12 live Projects from DB...');
	const projectTranslations: Record<number, any> = {
		1: {
			title: i18n('Personal Portfolio', 'Portofolio Personal', 'パーソナルポートフォリオ', 'الملف التعريفي الشخصي'),
			subtitle: i18n(
				'Modern developer portfolio built with SvelteKit & Prisma',
				'Portofolio developer modern dibangun dengan SvelteKit & Prisma',
				'SvelteKitとPrismaで構築されたモダンな開発者ポートフォリオ',
				'ملف تعريفي للمطور مبني باستخدام SvelteKit و Prisma'
			),
			description: i18n(
				'A high-performance personal portfolio and dynamic CMS built with SvelteKit, TypeScript, TailwindCSS, and PostgreSQL. Features dynamic multi-language switching (EN, ID, JA, AR), dark/light mode with view transitions, and an automated publishing workflow via Obsidian.',
				'Portofolio personal berkinerja tinggi dan CMS dinamis yang dibangun dengan SvelteKit, TypeScript, TailwindCSS, dan PostgreSQL. Menampilkan pergantian multi-bahasa dinamis (EN, ID, JA, AR), dark/light mode dengan view transition ripple, dan alur kerja publikasi otomatis via Obsidian.',
				'SvelteKit、TypeScript、TailwindCSS、PostgreSQLで構築された高パフォーマンスなポートフォリオ＆動的CMS。多言語切り替え（英語、インドネシア語、日本語、アラビア語）、ビュートランジション付きダークモード、Obsidian連携による自動公開ワークフローを搭載。',
				'ملف تعريفي عالي الأداء ونظام إدارة محتوى ديناميكي تم بناؤه باستخدام SvelteKit و TypeScript و TailwindCSS و PostgreSQL يدعم لغات متعددة.'
			)
		},
		2: {
			title: i18n('Omnichannel Loyalty Platform', 'Platform Loyalitas Omnichannel', 'オムニチャネルロイヤルティプラットフォーム', 'منصة ولاء العملاء متعددة القنوات'),
			subtitle: i18n(
				'Customer rewards & point transaction engine',
				'Mesin transaksi poin dan reward pelanggan',
				'顧客リワード＆ポイント取引エンジン',
				'محرك مكافآت ونقاط العملاء'
			),
			description: i18n(
				'A customer rewards platform serving both retail point-of-sale terminals and mobile apps, built with Laravel and MySQL. Features append-only point ledger accounting and transaction row locks to prevent double-spending across distributed channels.',
				'Platform reward pelanggan yang melayani terminal POS ritel dan aplikasi seluler, dibangun dengan Laravel dan MySQL. Menggunakan pencatatan buku besar poin append-only dan row-lock transaksi untuk mencegah double-spending di seluruh saluran.',
				'POS端末とモバイルアプリの両方に対応した顧客リワードプラットフォーム。LaravelとMySQLで構築。追記専用ポイント台帳とトランザクション行ロックにより、分散チャネルでの二重利用を防止。',
				'منصة لمكافآت العملاء تخدم نقاط البيع بالتجزئة وتطبيقات الهواتف المحمولة مبنية باستخدام Laravel و MySQL.'
			)
		},
		3: {
			title: i18n('Warehouse Management System', 'Sistem Manajemen Gudang (WMS)', '倉庫管理システム (WMS)', 'نظام إدارة المستودعات'),
			subtitle: i18n(
				'Inventory & logistics tracking solution',
				'Solusi pelacakan inventaris & logistik',
				'在庫および物流追跡ソリューション',
				'حلول تتبع المخزون والخدمات اللوجستية'
			),
			description: i18n(
				'A comprehensive warehouse and inventory tracking system built with Laravel and MySQL. Streamlines goods receipt, location picking, stock transfers, and automated threshold alerts for enterprise supply chains.',
				'Sistem pelacakan inventaris dan pergudangan komprehensif yang dibangun dengan Laravel dan MySQL. Mengoptimalkan penerimaan barang, picking lokasi, transfer stok, dan peringatan batas minimum otomatis.',
				'LaravelとMySQLで構築された包括的な倉庫および在庫追跡システム。入庫、ロケーションピッキング、在庫移動、自動アラートによりサプライチェーンを合理化。',
				'نظام شامل لإدارة المستودعات وتتبع المخزون مبني باستخدام Laravel و MySQL.'
			)
		},
		4: {
			title: i18n('Upskilling Go Project', 'Proyek Upskilling Golang', 'Go言語スキルアッププロジェクト', 'مشروع تطوير مهارات Go'),
			subtitle: i18n(
				'High-concurrency microservices in Go',
				'Microservices konkurensi tinggi dengan Go',
				'Goによる高並行性マイクロサービス',
				'خدمات مصغرة عالية التزامن باستخدام Go'
			),
			description: i18n(
				'Exploratory microservice project in Go implementing goroutines, worker pools, clean architecture, and gRPC communication for ultra-low latency transaction processing.',
				'Proyek eksplorasi microservice menggunakan Go yang menerapkan goroutines, worker pools, clean architecture, dan komunikasi gRPC untuk pemrosesan transaksi latensi ultra-rendah.',
				'Goroutine、ワーカープール、クリーンアーキテクチャ、超低レイテンシ処理のためのgRPC通信を実装したGoによるマイクロサービス開発プロジェクト。',
				'مشروع استكشافي للخدمات المصغرة باستخدام Go يركز على الأداء العالي والمعمارية النظيفة.'
			)
		},
		5: {
			title: i18n('KPI App for Teachers', 'Aplikasi KPI Guru', '教員向けKPI管理アプリ', 'تطبيق مؤشرات الأداء للمعلمين'),
			subtitle: i18n(
				'Performance evaluation system for educators',
				'Sistem evaluasi kinerja untuk tenaga pendidik',
				'教育者のための業績評価システム',
				'نظام تقييم الأداء للمعلمين'
			),
			description: i18n(
				'A performance evaluation and KPI scoring platform tailored for academic institutions, built with Laravel and MySQL. Digitizes teacher activity tracking, semester evaluations, and administrative approval workflows.',
				'Platform evaluasi kinerja dan penilaian KPI yang disesuaikan untuk institusi pendidikan, dibangun dengan Laravel dan MySQL. Mendigitalkan pelacakan aktivitas guru, evaluasi semester, dan alur persetujuan administratif.',
				'教育機関向けにカスタマイズされた業績評価およびKPIスコアリングプラットフォーム。教員の活動追跡、学期ごとの評価、承認ワークフローをデジタル化。',
				'منصة لتقييم الأداء وإدارة مؤشرات الأداء الرئيسية للمؤسسات التعليمية.'
			)
		},
		6: {
			title: i18n('Notion-GCalendar Sync', 'Sinkronisasi Notion & Google Calendar', 'Notion-Googleカレンダー同期ツール', 'مزامنة Notion مع تقويم Google'),
			subtitle: i18n(
				'Automated calendar event synchronizer',
				'Sinkronisasi otomatis event kalender',
				'カレンダーイベント自動同期ツール',
				'أداة مزامنة تلقائية لتقويم Google و Notion'
			),
			description: i18n(
				'An automated integration tool that synchronizes Notion database tasks with Google Calendar events via serverless webhooks, ensuring two-way scheduling consistency.',
				'Alat integrasi otomatis yang menyinkronkan tugas database Notion dengan jadwal Google Calendar melalui serverless webhook, memastikan konsistensi jadwal dua arah.',
				'サーバーレスWebhookを介してNotionデータベースのタスクとGoogleカレンダーのイベントを双方向で同期する自動統合ツール。',
				'أداة تكامل تلقائية لمزامنة مهام Notion مع تقويم Google لضمان تناسق المواعيد.'
			)
		},
		7: {
			title: i18n('Crowdfunding Platform', 'Platform Crowdfunding', 'クラウドファンディングプラットフォーム', 'منصة التمويل الجماعي'),
			subtitle: i18n(
				'Digital fundraising & donation solution',
				'Solusi penggalangan dana & donasi digital',
				'デジタル資金調達＆寄付ソリューション',
				'حلول التمويل الجماعي والتبرعات الرقمية'
			),
			description: i18n(
				'Maintained and optimized a crowdfunding platform with a Laravel PHP backend API and a Nuxt.js frontend CMS. Enhanced payment reconciliation, donor transparency, and campaign management workflows.',
				'Memelihara dan mengoptimalkan platform crowdfunding dengan backend API Laravel dan frontend CMS Nuxt.js. Meningkatkan rekonsiliasi pembayaran, transparansi donatur, dan alur pengelolaan kampanye.',
				'LaravelバックエンドAPIとNuxt.jsフロントエンドCMSで構築されたクラウドファンディングプラットフォームの保守と最適化。決済照合や寄付の透明性を向上。',
				'منصة تمويل جماعي مبنية باستخدام Laravel و Nuxt.js لدعم الحملات الخيرية وجمع التبرعات.'
			)
		},
		8: {
			title: i18n('Company Profile', 'Profil Perusahaan (Multilingual)', 'コーポレートサイト (多言語対応)', 'الموقع التعريفي للشركة'),
			subtitle: i18n(
				'Corporate website with i18n support',
				'Website korporat dengan dukungan multi-bahasa',
				'多言語対応のコーポレートWebサイト',
				'موقع تعريفي للشركات متعدد اللغات'
			),
			description: i18n(
				'Designed and developed an interactive corporate profile with multilingual translation support, responsive modern design, and optimized asset loading using Laravel and MySQL.',
				'Merancang dan mengembangkan website profil korporat interaktif dengan dukungan terjemahan multi-bahasa, desain modern responsif, dan optimasi aset menggunakan Laravel dan MySQL.',
				'LaravelとMySQLを使用して多言語翻訳をサポートするインタラクティブな企業プロフィールサイトを設計・開発。最適化されたアセット配信を実装。',
				'موقع تعريفي تفاعلي للشركات يدعم لغات متعددة وتصميم حديث وسريع.'
			)
		},
		9: {
			title: i18n('Admission Application', 'Aplikasi Pendaftaran Mahasiswa', '入学申請・学生管理システム', 'تطبيق التسجيل والقبول'),
			subtitle: i18n(
				'Student enrollment management system',
				'Sistem manajemen pendaftaran mahasiswa baru',
				'学生登録・入学選考管理システム',
				'نظام إدارة قبول وتسجيل الطلاب'
			),
			description: i18n(
				'An end-to-end student admission and enrollment tracking application built with Laravel and MySQL. Features document uploads, automated application review scoring, and payment gateway integration.',
				'Aplikasi pendaftaran mahasiswa dan pelacakan seleksi end-to-end yang dibangun dengan Laravel dan MySQL. Dilengkapi upload dokumen, penilaian berkas otomatis, dan integrasi payment gateway.',
				'LaravelとMySQLで構築された学生の入学申請および選考管理システム。書類アップロード、自動選考スコアリング、決済ゲートウェイ連携を搭載。',
				'نظام متكامل لإدارة طلبات القبول والتحاق الطلاب الجدد بالمؤسسات الأكاديمية.'
			)
		},
		10: {
			title: i18n('Ride-sharing Platform', 'Platform Ride-sharing', 'ライドシェアプラットフォーム', 'منصة مشاركة الرحلات'),
			subtitle: i18n(
				'Transportation service application',
				'Aplikasi layanan transportasi digital',
				'交通サービスアプリケーション',
				'تطبيق خدمات النقل التشاركي'
			),
			description: i18n(
				'Maintained and optimized a ride-sharing dispatch service built with Laravel and MySQL. Improved geospatial queries, driver dispatch routing algorithms, and transaction stability.',
				'Memelihara dan mengoptimalkan layanan ride-sharing yang dibangun dengan Laravel dan MySQL. Memperbaiki query geospasial, algoritma penugasan driver, dan stabilitas transaksi.',
				'LaravelとMySQLで構築されたライドシェア配車サービスの保守と最適化。地理空間クエリ、ドライバー配車アルゴリズム、取引安定性を向上。',
				'منصة لخدمات النقل التشاركي وحجز الرحلات مع تحسين الاستعلامات المكانية وسرعة المعالجة.'
			)
		},
		11: {
			title: i18n('Product Traceability System', 'Sistem Keterlacakan Produk (Traceability)', '製品トレーサビリティシステム', 'نظام تتبع المنتجات وسلاسل الإمداد'),
			subtitle: i18n(
				'Supply chain quality & compliance solution',
				'Solusi kualitas & kepatuhan rantai pasok',
				'サプライチェーンの品質およびコンプライアンスソリューション',
				'حلول تتبع جودة سلاسل الإمداد والامتثال'
			),
			description: i18n(
				'A supply chain traceability platform built with Laravel and MySQL, enabling end-to-end tracking of manufactured goods from raw materials to distribution with batch QR verification.',
				'Platform keterlacakan rantai pasok yang dibangun dengan Laravel dan MySQL, memungkinkan pelacakan barang manufaktur dari bahan mentah hingga distribusi dengan verifikasi barcode/QR batch.',
				'LaravelとMySQLで構築されたサプライチェーントレーサビリティプラットフォーム。原材料から流通までのエンドツーエンド追跡とQRバッチ検証を実現。',
				'منصة لتتبع المنتجات وسلسلة التوريد من المواد الخام حتى التوزيع لضمان مراقبة الجودة.'
			)
		},
		12: {
			title: i18n(
				'EasyHTA: Vaccine Analytics Platform',
				'EasyHTA: Platform Analitik Vaksin',
				'EasyHTA: ワクチン経済性分析プラットフォーム',
				'منصة تحليلات اللقاحات EasyHTA'
			),
			subtitle: i18n(
				'Interactive Cost-Effectiveness & Budget Impact Analysis Tool for Healthcare Decision Making',
				'Alat Analisis Efektivitas Biaya & Dampak Anggaran Interaktif untuk Keputusan Kesehatan',
				'医療意思決定のための費用対効果および予算影響分析ツール',
				'أداة تحليل فعالية التكلفة وتأثير الميزانية لاتخاذ القرارات الصحية'
			),
			description: i18n(
				'Designed and built a complete Health Technology Assessment (HTA) platform to model the cost-effectiveness of vaccination programs. Features a React/TypeScript frontend with an interactive decision tree builder and a robust R backend executing real-time Markov chain simulations via heemod.',
				'Merancang dan membangun platform Health Technology Assessment (HTA) lengkap untuk memodelkan efektivitas biaya program vaksinasi. Menampilkan frontend React/TypeScript dengan decision tree builder interaktif dan backend R tangguh yang menjalankan simulasi Markov chain realtime via heemod.',
				'ワクチン接種プログラムの費用対効果をモデル化する包括的な医療技術評価（HTA）プラットフォーム。ドラッグ＆ドロップ対応の決定木ビルダーを備えたReact/TypeScriptフロントエンドと、heemodを介してリアルタイムマルコフ連鎖シミュレーションを実行する堅牢なRバックエンドを統合。',
				'منصة متطورة لتقييم التكنولوجيا الصحية لنمذجة فعالية التكلفة لبرامج التطعيم ومحاكاة سلاسل ماركوف.'
			)
		}
	};

	for (const [idStr, data] of Object.entries(projectTranslations)) {
		const id = Number(idStr);
		await prisma.project.update({
			where: { id },
			data: {
				title: data.title,
				subtitle: data.subtitle,
				description: data.description
			}
		});
	}

	// 5. Seed Initial Multilingual Blog (Enterprise AI Software Factory)
	console.log('📝 Seeding initial multilingual blog post...');
	const softwareFactoryBlog = {
		title: i18n(
			'Building an Enterprise AI Software Factory: Dual-Layer Proxy & Context Graph Architecture',
			'Membangun Enterprise AI Software Factory: Arsitektur Dual-Layer Proxy dan Context Graph',
			'エンタープライズAIソフトウェアファクトリーの構築：デュアルレイヤープロキシとコンテキストグラフ',
			'بناء مصنع برمجيات الذكاء الاصطناعي للمؤسسات: هندسة الوكيل ثنائي الطبقة ورسم بياني للسياق'
		),
		slug: 'enterprise-ai-software-factory',
		description: i18n(
			'Why unconstrained prompt engineering fails in regulated enterprise banking, how a dual-layer reverse proxy gateway enforces deterministic boundaries, and the honest architectural trade-offs.',
			'Mengapa prompt engineering saja tidak cukup untuk sistem perbankan tergulasi, bagaimana memisahkan guardrail lokal dan reverse proxy terpusat, serta analisis objektif trade-offs di baliknya.',
			'規制の厳しい企業向けバンキングにおいてプロンプトエンジニアリングだけでは不十分な理由、デュアルレイヤーリバースプロキシゲートウェイが決定論的境界を強制する方法、およびそのトレードオフ。',
			'لماذا تفشل هندسة الأوامر التقليدية في الأنظمة المصرفية المقيدة، وكيف تفرض بوابات الوكيل المزدوجة حدودا محددة بدقة.'
		),
		excerpt: i18n(
			'Prompt engineering is advisory; reverse proxy gateways and compiler gates are deterministic laws.',
			'Instruksi prompt hanyalah anjuran; reverse proxy gateway dan compiler gate adalah hukum pasti.',
			'プロンプト指示は単なる助言に過ぎません。リバースプロキシゲートウェイとコンパイラゲートこそが確実な掟です。',
			'تعليمات الأوامر هي مجرد نصائح، بينما بوابات البروكسي وقواعد المترجم هي قوانين ملزمة.'
		),
		imageUrl: '/images/blogs/enterprise-factory-architecture.jpg',
		published: true,
		publishedAt: new Date(),
		featured: true,
		readingTime: 8,
		locale: 'en',
		content: i18n(
			`<p>Every team experimenting with AI coding agents eventually hits the same ceiling in enterprise banking. Without hard deterministic boundaries, agents face context bloat, chatty ping-pong exploration, and architecture drift.</p><h2>The Dual-Layer Architecture</h2><p>Rather than letting an agent communicate directly with LLM providers, an enterprise software factory splits execution into a local workspace boundary and a central reverse proxy gateway.</p><ul><li><strong>Local Workspace Interceptor:</strong> Pre-tool execution hooks that block credential exfiltration (Keychain, .env) before shell execution.</li><li><strong>Enterprise Proxy Gateway:</strong> Central reverse proxy that queries a software dependency graph in Memgraph and injects exact boundary contracts before forwarding to LLMs.</li></ul>`,
			`<p>Eksperimen menggunakan AI coding agent di proyek personal selalu terasa menakjubkan. Namun ketika dibawa ke ekosistem perbankan enterprise yang tergulasi, pendekatan prompt engineering langsung menemui jalan buntu.</p><h2>Arsitektur Dual-Layer</h2><p>Sistem ini memisahkan tanggung jawab secara tegas antara batasan mesin lokal developer dan gerbang reverse proxy terpusat.</p><ul><li><strong>Local Workspace Interceptor:</strong> Hook lokal yang menjegal akses kredensial (Keychain, file .env) di level OS sebelum dieksekusi.</li><li><strong>Enterprise Proxy Gateway:</strong> Reverse proxy sentral yang mengekstrak entitas layanan, query ke Memgraph, dan menyuntikkan boundary contract ke payload LLM secara realtime.</li></ul>`,
			`<p>AIコーディングエージェントの大規模エンタープライズ導入には、決定論的な境界線が必要です。本記事では、デュアルレイヤーリバースプロキシとナレッジグラフを活用したソフトウェアファクトリーのアーキテクチャを解説します。</p>`,
			`<p>توضح هذه المقالة كيفية بناء مصنع برمجيات ذكاء اصطناعي للمؤسسات بالاعتماد على بروكسي ثنائي الطبقة ورسم بياني للسياق لضمان الأمان والامتثال المصرفي.</p>`
		),
		tags: ['AI', 'Architecture', 'Enterprise', 'Backend']
	};

	const tagConnect = softwareFactoryBlog.tags.map((name) => ({
		where: { name },
		create: { name, isTech: true }
	}));

	await prisma.blog.upsert({
		where: { slug: softwareFactoryBlog.slug },
		update: {
			title: softwareFactoryBlog.title,
			description: softwareFactoryBlog.description,
			excerpt: softwareFactoryBlog.excerpt,
			content: softwareFactoryBlog.content,
			imageUrl: softwareFactoryBlog.imageUrl,
			published: true,
			publishedAt: softwareFactoryBlog.publishedAt,
			featured: true,
			readingTime: 8,
			locale: 'en',
			tags: { set: [], connectOrCreate: tagConnect }
		},
		create: {
			title: softwareFactoryBlog.title,
			slug: softwareFactoryBlog.slug,
			description: softwareFactoryBlog.description,
			excerpt: softwareFactoryBlog.excerpt,
			content: softwareFactoryBlog.content,
			imageUrl: softwareFactoryBlog.imageUrl,
			published: true,
			publishedAt: softwareFactoryBlog.publishedAt,
			featured: true,
			readingTime: 8,
			locale: 'en',
			tags: { connectOrCreate: tagConnect }
		}
	});

	console.log('✅ Multilingual seeding completed successfully!');
}

main()
	.catch((e) => {
		console.error('❌ Seeding failed:', e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
