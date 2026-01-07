import db from "../models/index.js";

const { DaftarHadir, PendaftaranKegiatan, User, Kegiatan } = db;
import certificateService from "./certificateService.js";

async function createAttendance(pendaftaran_id, ip_address, user_agent) {
  try {
    const pendaftaran = await PendaftaranKegiatan.findByPk(pendaftaran_id, {
      include: [
        {
          model: Kegiatan,
          as: "kegiatan",
          include: [
            {
              model: EventCertificateTemplate,
              as: "certificate_template",
            },
          ],
        },
        { model: User, as: "user" },
      ],
    });

    if (!pendaftaran) {
      throw new Error("Pendaftaran tidak ditemukan");
    }

    const existingAbsen = await DaftarHadir.findOne({
      where: { pendaftaran_id },
    });

    if (existingAbsen) {
      throw new Error("Peserta sudah melakukan absensi");
    }

    const absen = await DaftarHadir.create({
      pendaftaran_id,
      ip_address,
      user_agent,
    });

    await pendaftaran.update({ status_pendaftaran: "hadir" });

    let certificateUrl = null;
    if (pendaftaran.kegiatan?.certificate_template) {
      try {
        certificateUrl = await certificateService.generateCertificateAfterAttendance(pendaftaran_id);
      } catch (certError) {
        console.error("Error generating certificate:", certError);
      }
    }

    return {
      absen,
      certificate_generated: !!certificateUrl,
      certificate_url: certificateUrl,
    };
  } catch (error) {
    console.error("Error in createAttendance:", error);
    throw error;
  }
}

async function getAllAttendances() {
  try {
    const list = await DaftarHadir.findAll({
      include: [
        {
          model: PendaftaranKegiatan,
          as: "pendaftaran",
          include: [
            { model: User, as: "user" },
            { model: Kegiatan, as: "kegiatan" },
          ],
        },
      ],
      order: [["waktu_absen", "DESC"]],
    });

    return list;
  } catch (error) {
    console.error("Error in getAllAttendances:", error);
    throw error;
  }
}

async function getAttendanceById(id) {
  try {
    const absen = await DaftarHadir.findByPk(id, {
      include: [
        {
          model: PendaftaranKegiatan,
          as: "pendaftaran",
          include: [
            { model: User, as: "user" },
            { model: Kegiatan, as: "kegiatan" },
          ],
        },
      ],
    });

    if (!absen) {
      throw new Error("Data absensi tidak ditemukan");
    }

    return absen;
  } catch (error) {
    console.error("Error in getAttendanceById:", error);
    throw error;
  }
}

async function deleteAttendance(id) {
  try {
    const absen = await DaftarHadir.findByPk(id);

    if (!absen) {
      throw new Error("Data absensi tidak ditemukan");
    }

    await absen.destroy();
    return { message: "Data absensi berhasil dihapus" };
  } catch (error) {
    console.error("Error in deleteAttendance:", error);
    throw error;
  }
}

export default {
  createAttendance,
  getAllAttendances,
  getAttendanceById,
  deleteAttendance,
};