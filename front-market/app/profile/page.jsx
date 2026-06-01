"use client";

import { useEffect, useState } from "react";
import { UploadButton } from "@/app/lib/uploadthing";
import { useAuth } from "@/app/lib/AuthContext";
import { usersApi } from "@/app/lib/api";
import { useToast } from "@/app/lib/FeedbackContext";

export default function ProfilePage() {
  const { user, token, updateCurrentUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setSurname(user.surname || "");
    setPhone(user.phone || "");
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await usersApi.updateMe({ name, surname, phone });
      updateCurrentUser(response.data);
      toast.success("Профиль обновлён");
    } catch (err) {
      toast.error(err.message || "Не удалось обновить профиль");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      toast.error("Новый пароль должен быть не короче 6 символов");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Пароли не совпадают");
      return;
    }

    setChangingPassword(true);
    try {
      await usersApi.changePassword({ currentPassword, newPassword });
      toast.success("Пароль обновлён");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.message || "Не удалось обновить пароль");
    } finally {
      setChangingPassword(false);
    }
  };

  const saveAvatar = async (uploadedFile) => {
    try {
      const response = await usersApi.updateAvatar({
        key: uploadedFile.key || "",
        url: uploadedFile.url || uploadedFile.ufsUrl || "",
      });
      updateCurrentUser(response.data);
      toast.success("Аватар обновлён");
    } catch (err) {
      toast.error(err.message || "Не удалось сохранить аватар");
    }
  };

  if (!token || !user) {
    return (
      <section className="profile">
        <div className="container">
          <h1>Профиль</h1>
          <div className="profile-message">Войдите в аккаунт для доступа</div>
        </div>
      </section>
    );
  }

  return (
    <section className="profile">
      <div className="container">
        <h1>Профиль</h1>

        <div className="profile-grid">
          <div className="profile-card">
            <h2>Аватар</h2>
            <div className="profile-avatar">
              {user.avatar?.url ? (
                <img src={user.avatar.url} alt={user.name || user.email} />
              ) : (
                <div className="profile-avatar-empty">
                  {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <UploadButton
              endpoint="avatarUploader"
              onClientUploadComplete={(res) => {
                if (res && res[0]) saveAvatar(res[0]);
              }}
              onUploadError={(err) => {
                toast.error(`Ошибка загрузки: ${err.message}`);
              }}
            />
          </div>

          <form className="profile-card profile-form" onSubmit={saveProfile}>
            <h2>Данные аккаунта</h2>
            <label>
              Имя
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Фамилия
              <input
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
              />
            </label>
            <label>
              Телефон
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
            <div className="profile-email">{user.email}</div>
            <button type="submit" disabled={saving}>
              {saving ? "Сохраняем..." : "Сохранить"}
            </button>
          </form>

          <form className="profile-card profile-form" onSubmit={changePassword}>
            <h2>Смена пароля</h2>
            <label>
              Текущий пароль
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </label>
            <label>
              Новый пароль
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
            <label>
              Повторите новый пароль
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>
            <button type="submit" disabled={changingPassword}>
              {changingPassword ? "Обновляем..." : "Обновить пароль"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
