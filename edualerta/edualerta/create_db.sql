-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 04-11-2025 a las 19:43:17
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `edualerta`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `activity_log`
--

CREATE TABLE `activity_log` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `action` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `activity_log`
--

INSERT INTO `activity_log` (`id`, `user_id`, `action`, `description`, `ip_address`, `created_at`) VALUES
(1, 12, 'registro', 'Usuario registrado exitosamente', '::1', '2025-10-31 19:03:33'),
(2, 13, 'registro', 'Usuario registrado exitosamente', '::1', '2025-10-31 19:19:10'),
(3, 14, 'registro', 'Usuario registrado exitosamente', '::1', '2025-10-31 19:27:35'),
(4, 15, 'registro', 'Usuario registrado exitosamente', '::1', '2025-10-31 19:33:45'),
(6, 17, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-02 01:35:16'),
(7, 18, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-02 01:42:44'),
(8, 19, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-03 00:36:52'),
(9, 20, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-03 00:53:13'),
(10, 21, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-03 23:42:16'),
(11, 22, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-03 23:47:15'),
(12, 23, 'registro', 'Usuario registrado exitosamente', '::1', '2025-11-04 18:39:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `announcements`
--

CREATE TABLE `announcements` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `target` varchar(100) DEFAULT 'Toda la Institucion',
  `category_id` int(11) DEFAULT NULL,
  `is_pinned` tinyint(1) DEFAULT 0,
  `author_id` int(11) NOT NULL,
  `author_email` varchar(255) DEFAULT NULL,
  `author_name` varchar(255) DEFAULT NULL,
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `status` enum('draft','published','archived') DEFAULT 'draft',
  `publish_date` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `announcements`
--

INSERT INTO `announcements` (`id`, `title`, `content`, `target`, `category_id`, `is_pinned`, `author_id`, `author_email`, `author_name`, `priority`, `status`, `publish_date`, `created_at`, `updated_at`) VALUES
(100, 'Reunión de padres - Grado 10', 'Se convoca a todos los padres de familia de grado 10 a reunión general el día viernes 15 de marzo a las 2:00 PM en el auditorio principal. Temas a tratar: rendimiento académico del primer periodo, convivencia escolar y cronograma de actividades del segundo periodo. Es importante su asistencia.', '10-A,10-B', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(101, 'Talleres de orientación vocacional', 'Los estudiantes de grado 10 y 11 participarán en talleres de orientación vocacional durante la semana del 18 al 22 de marzo. Se trabajarán temas de autoconocimiento, exploración de carreras universitarias y técnicas de estudio. Los talleres se realizarán en horario de clase según cronograma que será publicado próximamente.', '10-A,10-B,11-A,11-B', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(102, 'Simulacro de evacuación', 'El próximo miércoles 20 de marzo a las 10:30 AM se realizará un simulacro de evacuación en toda la institución. Pedimos a toda la comunidad educativa seguir las indicaciones del personal de seguridad y brigadistas. Es obligatorio participar. Recuerden mantener la calma y seguir las rutas de evacuación establecidas.', 'Toda la Institucion', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(103, 'Fecha límite pago de pensión', 'Recordamos a los padres de familia que la fecha límite para el pago de la pensión del mes de marzo es el día 25. Pueden realizar el pago en tesorería de lunes a viernes de 7:00 AM a 3:00 PM, o a través de la plataforma de pagos en línea disponible en nuestra página web. Para cualquier consulta contactar a la oficina de administración.', 'Toda la Institucion', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(104, 'Torneo deportivo interclases', 'Ya están abiertas las inscripciones para el torneo deportivo interclases 2025. Categorías: fútbol, baloncesto, voleibol y atletismo. Los interesados deben inscribirse con el profesor de educación física de su grado antes del 28 de marzo. El torneo iniciará la primera semana de abril. ¡Los esperamos!', 'Toda la Institucion', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(105, 'Jornada de vacunación escolar', 'El Ministerio de Salud realizará jornada de vacunación en nuestra institución el día 26 de marzo para estudiantes de grados 6 y 7. Se aplicarán refuerzos según esquema nacional. Los padres que NO autoricen la vacunación deben enviar carta firmada antes del 22 de marzo a coordinación académica.', '6-A,6-B,6-C,7-A,7-B', NULL, 0, 0, 'animeysvalencia@gmail.com', 'Animes', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(106, 'Entrega de boletines', 'La entrega de boletines del primer periodo académico se realizará el sábado 30 de marzo de 8:00 AM a 12:00 PM. Es importante la asistencia de los padres de familia para conocer el desempeño académico y disciplinario de sus hijos. Los docentes estarán disponibles para atención personalizada.', 'Toda la Institucion', NULL, 0, 0, 'animeysvalencia@gmail.com', 'Animes', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(107, 'Salida pedagógica al museo', 'Los estudiantes de grados 6, 7 y 8 realizarán salida pedagógica al Museo de Ciencias Naturales el día 3 de abril. Salida: 7:30 AM, regreso aproximado: 3:00 PM. Costo: $25.000 (incluye transporte y entrada). Autorización y pago hasta el 28 de marzo. Llevar refrigerio, agua y vestir uniforme de educación física.', '6-A,6-B,6-C,7-A,7-B,8-A,8-B', NULL, 0, 0, 'animeysvalencia@gmail.com', 'Animes', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(108, 'Taller prevención del bullying', 'Durante la semana del 25 al 29 de marzo se realizarán talleres de prevención del acoso escolar en todos los grados. La psicóloga institucional trabajará con los estudiantes temas de convivencia, respeto y resolución pacífica de conflictos. Agradecemos el apoyo de los padres reforzando estos temas en casa.', 'Toda la Institucion', NULL, 0, 0, 'animeysvalencia@gmail.com', 'Animes', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(109, 'Concurso del Día del Idioma', 'En celebración del Día del Idioma, el 23 de abril realizaremos concurso de ortografía y lectura en voz alta. Habrá categorías por grado con premios para los ganadores. Los interesados en participar deben inscribirse con su profesor de español hasta el 5 de abril. ¡Anímate a participar!', 'Toda la Institucion', NULL, 0, 0, 'animeysvalencia@gmail.com', 'Animes', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(110, 'Mantenimiento plataforma virtual', 'Informamos que la plataforma virtual educativa estará en mantenimiento el domingo 17 de marzo de 6:00 AM a 2:00 PM. Durante este tiempo no estará disponible el acceso a tareas, calificaciones ni material de apoyo. Agradecemos planificar sus actividades con anticipación. Disculpen las molestias.', 'Toda la Institucion', NULL, 0, 0, 'usuariowebmaster@edualerta.com', 'Admin Sistema', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(111, 'Semana de la ciencia', 'Del 8 al 12 de abril celebraremos la Semana de la Ciencia y la Tecnología con exposiciones, experimentos y conferencias. Los estudiantes presentarán proyectos de investigación científica. Invitamos a toda la comunidad educativa a participar. Padres de familia pueden asistir el viernes 12 de 9:00 AM a 12:00 PM para conocer los proyectos.', 'Toda la Institucion', NULL, 0, 0, 'usuariowebmaster@edualerta.com', 'Admin Sistema', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(112, 'Cambio de horario', 'Debido a capacitación docente, la última semana de marzo (25 al 29) las clases finalizarán a las 12:00 PM en lugar de 3:00 PM. Los estudiantes deben ser recogidos puntualmente. No habrá servicio de restaurante escolar estos días. Agradecemos tomar las previsiones necesarias para el transporte de sus hijos.', 'Toda la Institucion', NULL, 0, 0, 'usuariowebmaster@edualerta.com', 'Admin Sistema', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(113, 'Feria del libro', 'La biblioteca escolar invita a la Feria del Libro que se realizará del 15 al 19 de abril. Habrá descuentos especiales en textos escolares y literatura juvenil. Además, contaremos con la visita de autores locales que compartirán con los estudiantes. Estaremos abiertos de 8:00 AM a 4:00 PM. ¡Los esperamos!', 'Toda la Institucion', NULL, 0, 0, 'usuariowebmaster@edualerta.com', 'Admin Sistema', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(114, 'Elección de representantes', 'Se abre convocatoria para elección de representantes estudiantiles al consejo directivo. Pueden postularse estudiantes de grados 9, 10 y 11 con buen rendimiento académico y disciplinario. Inscripciones del 18 al 25 de marzo en coordinación de convivencia. Elecciones: 5 de abril. Requisitos y funciones disponibles en cartelera principal.', '9-A,9-B,10-A,10-B,11-A,11-B', NULL, 0, 0, 'usuariowebmaster@edualerta.com', 'Admin Sistema', 'medium', 'published', NULL, '2025-11-03 23:01:44', '2025-11-03 23:01:44'),
(115, 'Celebración del Día del Estudiante', '🎉 Lunes 18 de noviembre\nHabrá actividades recreativas, concursos y sorpresas. ¡Ven con toda tu energía!', 'Toda la Institución', NULL, 0, 0, 'florentinoemir@gmail.com', 'Florentino Emir', 'medium', 'draft', NULL, '2025-11-03 23:08:39', '2025-11-03 23:08:39'),
(116, 'Concurso de Emprendimiento Escolar', '💡 Del 4 al 20 de noviembre\nPresenta tu idea innovadora. Los mejores proyectos recibirán asesoría y reconocimiento institucional.', 'Toda la Institución', NULL, 0, 0, 'arlines@gmail.com', 'ar{ines asprilla', 'medium', 'draft', NULL, '2025-11-03 23:44:49', '2025-11-03 23:44:49');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `user_email` varchar(150) NOT NULL,
  `announcement_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `favorites`
--

INSERT INTO `favorites` (`id`, `user_email`, `announcement_id`, `created_at`) VALUES
(1, 'nayramarianap@gmail.com', 9, '2025-10-30 21:09:25'),
(2, 'nayramarianap@gmail.com', 1, '2025-10-30 21:09:37'),
(4, 'nayramarianap@gmail.com', 6, '2025-10-30 22:11:22'),
(5, 'nayramarianap@gmail.com', 12, '2025-10-30 22:19:08'),
(6, 'javierorlando@gmail.com', 10, '2025-10-30 23:12:00'),
(7, 'javierorlando@gmail.com', 8, '2025-10-30 23:42:43'),
(8, 'arlinesvalencia@gmail.com', 1, '2025-10-31 19:06:27'),
(9, 'arlinesvalencia@gmail.com', 10, '2025-10-31 19:06:28'),
(10, 'profesor02@gmail.com', 22, '2025-11-02 03:11:26'),
(11, 'profesor02@gmail.com', 12, '2025-11-02 03:11:52'),
(12, 'profesor02@gmail.com', 6, '2025-11-02 03:12:15'),
(13, 'profesor02@gmail.com', 2, '2025-11-02 03:12:28'),
(14, 'profesor02@gmail.com', 16, '2025-11-02 03:12:42'),
(15, 'lunasofia@gmail.com', 6, '2025-11-03 00:45:50'),
(17, 'florentinoemir@gmail.com', 16, '2025-11-03 22:19:29'),
(18, 'florentinoemir@gmail.com', 10, '2025-11-03 22:19:42'),
(19, 'florentinoemir@gmail.com', 1, '2025-11-03 22:28:23'),
(20, 'florentinoemir@gmail.com', 104, '2025-11-03 23:07:30'),
(21, 'florentinoemir@gmail.com', 108, '2025-11-03 23:07:32'),
(22, 'florentinoemir@gmail.com', 111, '2025-11-03 23:07:34'),
(23, 'florentinoemir@gmail.com', 115, '2025-11-03 23:08:45'),
(25, 'arlines@gmail.com', 102, '2025-11-03 23:43:03'),
(26, 'arlines@gmail.com', 106, '2025-11-03 23:43:06'),
(27, 'arlines@gmail.com', 108, '2025-11-03 23:43:08'),
(28, 'arlines@gmail.com', 116, '2025-11-03 23:45:02'),
(29, 'emanuel@gmail.com', 103, '2025-11-03 23:47:57'),
(30, 'emanuel@gmail.com', 104, '2025-11-03 23:47:58'),
(31, 'emanuel@gmail.com', 109, '2025-11-03 23:47:59');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `grades`
--

CREATE TABLE `grades` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `subject` varchar(100) NOT NULL,
  `grade` decimal(5,2) NOT NULL,
  `semester` varchar(20) NOT NULL,
  `academic_year` int(11) NOT NULL,
  `teacher_id` int(11) DEFAULT NULL,
  `comments` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `grades`
--

INSERT INTO `grades` (`id`, `student_id`, `subject`, `grade`, `semester`, `academic_year`, `teacher_id`, `comments`, `created_at`, `updated_at`) VALUES
(1, 3, 'Matemáticas', 4.50, '1', 2025, 2, NULL, '2025-10-28 23:39:01', '2025-10-28 23:39:01'),
(2, 3, 'Español', 4.20, '1', 2025, 2, NULL, '2025-10-28 23:39:01', '2025-10-28 23:39:01'),
(3, 3, 'Ciencias', 4.80, '1', 2025, 2, NULL, '2025-10-28 23:39:01', '2025-10-28 23:39:01');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `institution_info`
--

CREATE TABLE `institution_info` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `address` text DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `principal_name` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `logo_url` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `institution_info`
--

INSERT INTO `institution_info` (`id`, `name`, `address`, `phone`, `email`, `website`, `principal_name`, `description`, `logo_url`, `created_at`, `updated_at`) VALUES
(1, 'I.E. San Juan Bosco Campo Valdes', 'Campo Valdes, Medellín', '(604) 123-4567', 'admin@iesanjuanboscocampovaldes.edu.co', NULL, 'Director Principal', NULL, NULL, '2025-10-28 23:39:00', '2025-10-28 23:39:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notices`
--

CREATE TABLE `notices` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `author_id` int(11) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `is_urgent` tinyint(1) DEFAULT 0,
  `expiry_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notifications_settings`
--

CREATE TABLE `notifications_settings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `email_notifications` tinyint(1) DEFAULT 1,
  `push_notifications` tinyint(1) DEFAULT 1,
  `sms_notifications` tinyint(1) DEFAULT 0,
  `announcement_notifications` tinyint(1) DEFAULT 1,
  `event_notifications` tinyint(1) DEFAULT 1,
  `grade_notifications` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `notifications_settings`
--

INSERT INTO `notifications_settings` (`id`, `user_id`, `email_notifications`, `push_notifications`, `sms_notifications`, `announcement_notifications`, `event_notifications`, `grade_notifications`, `created_at`, `updated_at`) VALUES
(1, 11, 1, 1, 0, 1, 1, 1, '2025-10-31 18:57:45', '2025-10-31 18:57:45'),
(2, 12, 1, 1, 0, 1, 1, 1, '2025-10-31 19:03:33', '2025-10-31 19:03:33'),
(3, 13, 1, 1, 0, 1, 1, 1, '2025-10-31 19:19:10', '2025-10-31 19:19:10'),
(4, 14, 1, 1, 0, 1, 1, 1, '2025-10-31 19:27:35', '2025-10-31 19:27:35'),
(5, 15, 1, 1, 0, 1, 1, 1, '2025-10-31 19:33:45', '2025-10-31 19:33:45'),
(7, 17, 1, 1, 0, 1, 1, 1, '2025-11-02 01:35:16', '2025-11-02 01:35:16'),
(8, 18, 1, 1, 0, 1, 1, 1, '2025-11-02 01:42:44', '2025-11-02 01:42:44'),
(9, 19, 1, 1, 0, 1, 1, 1, '2025-11-03 00:36:52', '2025-11-03 00:36:52'),
(10, 20, 1, 1, 0, 1, 1, 1, '2025-11-03 00:53:13', '2025-11-03 00:53:13'),
(11, 21, 1, 1, 0, 1, 1, 1, '2025-11-03 23:42:16', '2025-11-03 23:42:16'),
(12, 22, 1, 1, 0, 1, 1, 1, '2025-11-03 23:47:15', '2025-11-03 23:47:15'),
(13, 23, 1, 1, 0, 1, 1, 1, '2025-11-04 18:39:35', '2025-11-04 18:39:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `search_history`
--

CREATE TABLE `search_history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `search_query` varchar(500) NOT NULL,
  `search_type` enum('announcement','event','user','general') DEFAULT 'general',
  `results_count` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('estudiante','personal') DEFAULT 'estudiante',
  `role` varchar(100) DEFAULT NULL,
  `grade` varchar(50) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `rol`, `role`, `grade`, `reset_token`, `reset_expires`, `created_at`) VALUES
(1, 'Admin Sistema', 'admin@escuela.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'personal', 'admin', NULL, NULL, NULL, '2025-10-28 23:39:00'),
(2, 'Juan Pérez', 'profesor@escuela.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'personal', 'teacher', NULL, NULL, NULL, '2025-10-28 23:39:00'),
(3, 'María García', 'estudiante@escuela.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'estudiante', 'student', '10-A', NULL, NULL, '2025-10-28 23:39:00'),
(4, 'Pedro López', 'padre@escuela.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'estudiante', 'parent', NULL, NULL, NULL, '2025-10-28 23:39:00'),
(5, 'Emmanuel', 'emmanuelpalaciosvalencia7@gmail.com', '$2y$10$c8t1B3wEHmNNRcJw03Uym.MTdZBUrHclVT9Aouw2pJdxUEkGMXmKu', 'estudiante', 'Estudiante', '6-A', NULL, NULL, '2025-10-29 00:51:33'),
(7, 'Emma', 'emmanuelpalaciosvalencia@gmail.com', '$2y$10$W4AEyII2CH1ZqSmHWSj12eba2kb1z2JbnyASgRsLyYCAQ.Bs4tA7i', 'estudiante', 'Estudiante', '6-A', NULL, NULL, '2025-10-29 01:03:31'),
(8, 'Javier O', 'javierorlando@gmail.com', '31211801jj', 'personal', 'Personal de la Institución', NULL, NULL, NULL, '2025-10-29 20:01:01'),
(9, 'estefany', 'estefany@gmail.com', '$2y$10$wphFuVWqmydiOO3iAREPwOnfBB7jegFDuDisgNxT5LodMrWLpB2pu', 'estudiante', 'Estudiante', '8-A', NULL, NULL, '2025-10-31 18:22:41'),
(10, 'mariana', 'marianavalencia@gmail.com', '$2y$10$ngH3qzp6oHlMNgh9iZ1KdepFUTfgBqQXuMwO8jAn7wY3iAazup9dm', 'estudiante', 'Estudiante', '6-B', NULL, NULL, '2025-10-31 18:33:53'),
(11, 'ana sofia', 'anasofia@gmail.com', '$2y$10$h1aiLzDSBlYuvyBSMn7QS.dmGkEhGD0nM7xm8WGdG6FyNHi8hoPpe', 'estudiante', 'Estudiante', '6-C', NULL, NULL, '2025-10-31 18:57:45'),
(12, 'Arlines', 'arlinesvalencia@gmail.com', 'malle0717', 'personal', 'Personal de la Institución', NULL, NULL, NULL, '2025-10-31 19:03:33'),
(13, 'Mariana V', 'marianav@gmail.com', '$2y$10$KjhKGp56DI5vO5PnoLaVQecfh1rpaMatuFdzFenOEeYCHeIWSkp4W', 'estudiante', 'Estudiante', '6-B', NULL, NULL, '2025-10-31 19:19:10'),
(14, 'nena', 'nenap@gmail.com', '$2y$10$yn6dKQbzmuDZPRrjkpn5hONpKtPpUqLvQAPUl4BcJEJZ.kSuJgmxi', 'estudiante', 'Estudiante', '7-A', NULL, NULL, '2025-10-31 19:27:35'),
(15, 'nayra', 'nayramarianap@gmail.com', '$2y$10$K7o8eKBEP4Yu/u/epmTaUedO2Jt.yBI9H7J3qRHBmz5hF0fnvo6OK', 'estudiante', 'Estudiante', '11-A', NULL, NULL, '2025-10-31 19:33:45'),
(17, 'ana sofia', 'sofiaardila@gmail.com', '$2y$10$5V.R33WZ0amEvUdyFII.7.L7YyhJQ3RHpqiiQENrQohbfskIm7NWS', 'estudiante', 'Estudiante', '8-A', NULL, NULL, '2025-11-02 01:35:16'),
(18, 'Profe 2', 'profesor02@gmail.com', '$2y$10$.fbhx.yEeUVc9vs7h2leYOqmcz7dChmqDEBU2C328WiaL8ZOryK5u', 'personal', 'Personal de la Institución', NULL, NULL, NULL, '2025-11-02 01:42:44'),
(19, 'Luna Sofia Rios', 'lunasofia@gmail.com', '$2y$10$0YByGcw3b.KK7n2Wqf2Yy.m4.IwMkn90rNi.jl8SbXfGRMiJ/UT.C', 'estudiante', 'Estudiante', '11-B', NULL, NULL, '2025-11-03 00:36:52'),
(20, 'Florentino Emir', 'florentinoemir@gmail.com', '$2y$10$qY4pGCf1SmYjhgwvS8VkB.Zm8eD4ndCAglwLE5ubwWNaOZDB3pcWe', 'personal', 'Personal de la Institución', NULL, NULL, NULL, '2025-11-03 00:53:13'),
(21, 'arines asprilla', 'arlines@gmail.com', '$2y$10$sI7Z33p4m4AtCik2rCOy6eFoYcVlgvydp3fGd/XFgizFtBDMQd/Wq', 'personal', 'Personal de la Institución', NULL, NULL, NULL, '2025-11-03 23:42:16'),
(22, 'emanuel', 'emanuel@gmail.com', '$2y$10$1Ue8.BzPztm3j3UWxiPC6eHZoNkFUqvJAAbtYxOOnT91si/4duPIa', 'estudiante', 'Estudiante', '6-A', NULL, NULL, '2025-11-03 23:47:15'),
(23, 'Karen Jimenez G', 'karenjimenez@gmail.com', '$2y$10$Yh3zGz6PUIKWr4QqPqTG2.fDI0k587Ty8B/1KpCH2YfdflH9sbw52', 'estudiante', 'Estudiante', '10-B', NULL, NULL, '2025-11-04 18:39:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_profiles`
--

CREATE TABLE `user_profiles` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `bio` text DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('male','female','other','prefer_not_to_say') DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `emergency_contact_name` varchar(255) DEFAULT NULL,
  `emergency_contact_phone` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_profiles`
--

INSERT INTO `user_profiles` (`id`, `user_id`, `bio`, `date_of_birth`, `gender`, `address`, `city`, `country`, `postal_code`, `emergency_contact_name`, `emergency_contact_phone`, `created_at`, `updated_at`) VALUES
(1, 5, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-29 00:51:33', '2025-10-29 00:51:33'),
(3, 7, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-29 01:03:31', '2025-10-29 01:03:31'),
(4, 8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-29 20:01:01', '2025-10-29 20:01:01'),
(5, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 18:22:41', '2025-10-31 18:22:41'),
(6, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 18:33:53', '2025-10-31 18:33:53'),
(7, 11, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 18:57:45', '2025-10-31 18:57:45'),
(8, 12, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 19:03:33', '2025-10-31 19:03:33'),
(9, 13, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 19:19:10', '2025-10-31 19:19:10'),
(10, 14, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 19:27:35', '2025-10-31 19:27:35'),
(11, 15, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-31 19:33:45', '2025-10-31 19:33:45'),
(13, 17, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-02 01:35:16', '2025-11-02 01:35:16'),
(14, 18, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-02 01:42:44', '2025-11-02 01:42:44'),
(15, 19, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-03 00:36:52', '2025-11-03 00:36:52'),
(16, 20, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-03 00:53:13', '2025-11-03 00:53:13'),
(17, 21, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-03 23:42:16', '2025-11-03 23:42:16'),
(18, 22, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-03 23:47:15', '2025-11-03 23:47:15'),
(19, 23, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-04 18:39:35', '2025-11-04 18:39:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_sessions`
--

CREATE TABLE `user_sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_sessions`
--

INSERT INTO `user_sessions` (`id`, `user_id`, `session_token`, `ip_address`, `user_agent`, `expires_at`, `created_at`) VALUES
(2, 7, '998f319387feaffcaced80e5aaafe52538a1f2e658f70c17cb625198df4f1125', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', '2025-11-05 02:03:52', '2025-10-29 01:03:52'),
(4, 8, 'fbdb36de290ac3bfd52ebec73f5a3b109c03e114647cecfec142846d4301e097', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', '2025-11-05 21:01:28', '2025-10-29 20:01:28');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `activity_log`
--
ALTER TABLE `activity_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_created` (`created_at`);

--
-- Indices de la tabla `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `author_id` (`author_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_publish_date` (`publish_date`);

--
-- Indices de la tabla `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_favorite` (`user_email`,`announcement_id`),
  ADD KEY `idx_user_email` (`user_email`),
  ADD KEY `idx_announcement` (`announcement_id`);

--
-- Indices de la tabla `grades`
--
ALTER TABLE `grades`
  ADD PRIMARY KEY (`id`),
  ADD KEY `teacher_id` (`teacher_id`),
  ADD KEY `idx_student` (`student_id`),
  ADD KEY `idx_academic_year` (`academic_year`);

--
-- Indices de la tabla `institution_info`
--
ALTER TABLE `institution_info`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `notices`
--
ALTER TABLE `notices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `author_id` (`author_id`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_expiry` (`expiry_date`);

--
-- Indices de la tabla `notifications_settings`
--
ALTER TABLE `notifications_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_settings` (`user_id`);

--
-- Indices de la tabla `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`),
  ADD KEY `idx_token` (`token`),
  ADD KEY `idx_user` (`user_id`);

--
-- Indices de la tabla `search_history`
--
ALTER TABLE `search_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_created` (`created_at`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_role` (`role`);

--
-- Indices de la tabla `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_profile` (`user_id`);

--
-- Indices de la tabla `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `idx_token` (`session_token`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_expires` (`expires_at`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `activity_log`
--
ALTER TABLE `activity_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=117;

--
-- AUTO_INCREMENT de la tabla `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT de la tabla `grades`
--
ALTER TABLE `grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `institution_info`
--
ALTER TABLE `institution_info`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `notices`
--
ALTER TABLE `notices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `notifications_settings`
--
ALTER TABLE `notifications_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `search_history`
--
ALTER TABLE `search_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT de la tabla `user_profiles`
--
ALTER TABLE `user_profiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `user_sessions`
--
ALTER TABLE `user_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `activity_log`
--
ALTER TABLE `activity_log`
  ADD CONSTRAINT `activity_log_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `grades`
--
ALTER TABLE `grades`
  ADD CONSTRAINT `grades_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grades_ibfk_2` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `notices`
--
ALTER TABLE `notices`
  ADD CONSTRAINT `notices_ibfk_1` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `notifications_settings`
--
ALTER TABLE `notifications_settings`
  ADD CONSTRAINT `notifications_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `password_resets`
--
ALTER TABLE `password_resets`
  ADD CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `search_history`
--
ALTER TABLE `search_history`
  ADD CONSTRAINT `search_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `user_profiles`
--
ALTER TABLE `user_profiles`
  ADD CONSTRAINT `user_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
