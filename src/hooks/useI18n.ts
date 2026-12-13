import type { i18n } from 'i18next';
import { useCallback, useEffect, useState } from 'react';

import { useShellService } from './useShellService';

export const NAMESPACE = 'xtreak';

// xtreak strings, registered into the shell's i18n as the `xtreak` namespace.
// `{name}` placeholders are filled by `t(key, { name })`.
export const xtreakTranslations = {
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      retry: 'Retry',
      saving: 'Saving…',
      saved: 'Saved',
      saveFailed: 'Not saved',
      loadFailed: 'Could not load data',
      noShell:
        'Running without mfex-shell: sign-in and data are unavailable here.',
    },
    tabs: { today: 'Today', month: 'Month', habits: 'Habits' },
    header: { settings: 'Settings' },
    today: {
      prevDay: 'Previous day',
      nextDay: 'Next day',
      goToday: 'Today',
      goals: 'Top 3 goals',
      goalPlaceholder: 'Goal {n}',
      goalDone: 'Mark goal {n} done',
      habits: "Today's habits",
      noHabitsToday: 'No habits scheduled for this day.',
      tickLabel: '{name}: {count} of {target}',
      schedule: 'Schedule',
      mood: 'Mood',
      note: 'How was your day?',
      notePlaceholder: 'Write a few lines about today…',
      quote: 'Quote of the day',
      quotePlaceholder: 'A line worth keeping',
      future: 'You can only tick habits up to today.',
    },
    mood: {
      1: 'Awful',
      2: 'Bad',
      3: 'Okay',
      4: 'Good',
      5: 'Great',
      clear: 'Clear mood',
    },
    month: {
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      thisMonth: 'This month',
      habit: 'Habit',
      streak: 'Streak',
      best: 'best {count}',
      completion: 'Done',
      mood: 'Mood',
      noHabits: 'No habits yet. Add one on the Habits tab.',
      cellLabel: '{name}, {date}: {count} of {target}',
      notScheduled: 'Not scheduled',
      legendDone: 'Done',
      legendPartial: 'Partly done',
      legendOpen: 'Open',
    },
    habits: {
      add: 'New habit',
      create: 'Create habit',
      edit: 'Edit habit',
      name: 'Name',
      namePlaceholder: 'e.g. Drink water',
      icon: 'Icon',
      color: 'Colour',
      days: 'Days',
      everyDay: 'Every day',
      target: 'Times per day',
      reminders: 'Reminders',
      remindersHint: 'In-app notifications on the habit’s scheduled days.',
      addReminder: 'Add reminder',
      removeReminder: 'Remove reminder',
      reminderTime: 'Time',
      archive: 'Archive',
      unarchive: 'Restore',
      archived: 'Archived',
      showArchived: 'Show archived',
      moveUp: 'Move up',
      moveDown: 'Move down',
      deleteTitle: 'Delete habit?',
      deleteBody: '“{name}” and its history will be removed.',
      empty: 'No habits yet',
      emptyHint: 'Add a habit to start ticking days on your monthly grid.',
      timesPerDay: '{count}× a day',
      reminderCount: '{count} reminders',
      created: 'Habit created',
      updated: 'Habit updated',
      deleted: 'Habit deleted',
      errors: {
        nameRequired: 'Name is required',
        nameTooLong: 'Name is too long',
        target: 'Enter a whole number from 1 to 50',
        time: 'Enter a time as HH:mm',
      },
    },
    settings: {
      title: 'xtreak settings',
      timezone: 'Timezone',
      timezoneHint:
        'Decides when your day starts and when reminders fire. Set from this device on first use.',
      useDevice: 'Use this device’s timezone ({tz})',
      reflectionReminder: 'Daily reflection reminder',
      reminderEnabled: 'Remind me to fill in my day',
      reminderTime: 'Time',
      saved: 'Settings saved',
      timezoneRequired: 'Choose a timezone',
    },
    daysShort: {
      sunday: 'Sun',
      monday: 'Mon',
      tuesday: 'Tue',
      wednesday: 'Wed',
      thursday: 'Thu',
      friday: 'Fri',
      saturday: 'Sat',
    },
  },
  vi: {
    common: {
      save: 'Lưu',
      cancel: 'Hủy',
      edit: 'Sửa',
      delete: 'Xóa',
      close: 'Đóng',
      retry: 'Thử lại',
      saving: 'Đang lưu…',
      saved: 'Đã lưu',
      saveFailed: 'Chưa lưu được',
      loadFailed: 'Không tải được dữ liệu',
      noShell:
        'Đang chạy ngoài mfex-shell: không có đăng nhập và dữ liệu ở đây.',
    },
    tabs: { today: 'Hôm nay', month: 'Tháng', habits: 'Thói quen' },
    header: { settings: 'Cài đặt' },
    today: {
      prevDay: 'Ngày trước',
      nextDay: 'Ngày sau',
      goToday: 'Hôm nay',
      goals: '3 mục tiêu chính',
      goalPlaceholder: 'Mục tiêu {n}',
      goalDone: 'Đánh dấu mục tiêu {n} đã xong',
      habits: 'Thói quen hôm nay',
      noHabitsToday: 'Không có thói quen nào cho ngày này.',
      tickLabel: '{name}: {count} trên {target}',
      schedule: 'Lịch trình',
      mood: 'Tâm trạng',
      note: 'Hôm nay bạn thế nào?',
      notePlaceholder: 'Viết vài dòng về hôm nay…',
      quote: 'Câu nói hôm nay',
      quotePlaceholder: 'Một câu đáng nhớ',
      future: 'Chỉ có thể đánh dấu đến hôm nay.',
    },
    mood: {
      1: 'Rất tệ',
      2: 'Tệ',
      3: 'Bình thường',
      4: 'Tốt',
      5: 'Tuyệt vời',
      clear: 'Bỏ chọn tâm trạng',
    },
    month: {
      prevMonth: 'Tháng trước',
      nextMonth: 'Tháng sau',
      thisMonth: 'Tháng này',
      habit: 'Thói quen',
      streak: 'Chuỗi',
      best: 'cao nhất {count}',
      completion: 'Hoàn thành',
      mood: 'Tâm trạng',
      noHabits: 'Chưa có thói quen. Thêm ở thẻ Thói quen.',
      cellLabel: '{name}, {date}: {count} trên {target}',
      notScheduled: 'Không có lịch',
      legendDone: 'Hoàn thành',
      legendPartial: 'Làm một phần',
      legendOpen: 'Chưa làm',
    },
    habits: {
      add: 'Thói quen mới',
      create: 'Tạo thói quen',
      edit: 'Sửa thói quen',
      name: 'Tên',
      namePlaceholder: 'VD: Uống nước',
      icon: 'Biểu tượng',
      color: 'Màu',
      days: 'Các ngày',
      everyDay: 'Mỗi ngày',
      target: 'Số lần mỗi ngày',
      reminders: 'Nhắc nhở',
      remindersHint: 'Thông báo trong ứng dụng vào các ngày có lịch.',
      addReminder: 'Thêm nhắc nhở',
      removeReminder: 'Xóa nhắc nhở',
      reminderTime: 'Giờ',
      archive: 'Lưu trữ',
      unarchive: 'Khôi phục',
      archived: 'Đã lưu trữ',
      showArchived: 'Hiện thói quen đã lưu trữ',
      moveUp: 'Lên trên',
      moveDown: 'Xuống dưới',
      deleteTitle: 'Xóa thói quen?',
      deleteBody: '“{name}” và lịch sử của nó sẽ bị xóa.',
      empty: 'Chưa có thói quen',
      emptyHint: 'Thêm một thói quen để bắt đầu đánh dấu trên bảng tháng.',
      timesPerDay: '{count} lần/ngày',
      reminderCount: '{count} nhắc nhở',
      created: 'Đã tạo thói quen',
      updated: 'Đã cập nhật thói quen',
      deleted: 'Đã xóa thói quen',
      errors: {
        nameRequired: 'Cần nhập tên',
        nameTooLong: 'Tên quá dài',
        target: 'Nhập số nguyên từ 1 đến 50',
        time: 'Nhập giờ dạng HH:mm',
      },
    },
    settings: {
      title: 'Cài đặt xtreak',
      timezone: 'Múi giờ',
      timezoneHint:
        'Quyết định khi nào một ngày bắt đầu và giờ nhắc nhở. Lấy từ thiết bị này ở lần dùng đầu.',
      useDevice: 'Dùng múi giờ của thiết bị ({tz})',
      reflectionReminder: 'Nhắc nhở tổng kết ngày',
      reminderEnabled: 'Nhắc tôi ghi lại ngày hôm nay',
      reminderTime: 'Giờ',
      saved: 'Đã lưu cài đặt',
      timezoneRequired: 'Chọn múi giờ',
    },
    daysShort: {
      sunday: 'CN',
      monday: 'T2',
      tuesday: 'T3',
      wednesday: 'T4',
      thursday: 'T5',
      friday: 'T6',
      saturday: 'T7',
    },
  },
};

export type TranslateVars = Record<string, string | number>;

/** Looks a dotted key up in a bundle; used when there is no shell i18n. */
export const lookup = (bundle: unknown, key: string): string | undefined => {
  const value = key
    .split('.')
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === 'object'
          ? (node as Record<string, unknown>)[part]
          : undefined,
      bundle
    );
  return typeof value === 'string' ? value : undefined;
};

export const interpolate = (text: string, vars?: TranslateVars) =>
  vars
    ? text.replace(/\{(\w+)\}/g, (match, name) =>
        name in vars ? String(vars[name]) : match
      )
    : text;

/**
 * Registers the `xtreak` namespace in the shell's i18n instance.
 * Returns true when translations are ready.
 */
export function useI18n() {
  const i18nInstance = useShellService<i18n>('i18n');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!i18nInstance) {
      setIsReady(false);
      return;
    }

    // Newer shells take the baseline and layer signed server patches on top.
    const { registerNamespace } = i18nInstance as i18n & {
      registerNamespace?: (
        ns: string,
        bundled: Record<string, Record<string, unknown>>
      ) => void;
    };
    if (typeof registerNamespace === 'function') {
      registerNamespace.call(i18nInstance, NAMESPACE, xtreakTranslations);
      setIsReady(true);
      return;
    }

    // Older shell: add the bundle to each language directly.
    Object.entries(xtreakTranslations).forEach(([lang, translations]) => {
      if (!i18nInstance.hasResourceBundle(lang, NAMESPACE)) {
        i18nInstance.addResourceBundle(lang, NAMESPACE, translations, true);
      }
    });
    setIsReady(true);
  }, [i18nInstance]);

  return { i18nInstance, isReady };
}

/**
 * Translation hook scoped to the `xtreak` namespace. Use this instead of
 * react-i18next's useTranslation. Without the shell it reads the bundled
 * English strings.
 */
export function useXtreakTranslation() {
  const { i18nInstance, isReady } = useI18n();
  const [, forceUpdate] = useState({});

  useEffect(() => {
    if (!i18nInstance) return;
    const onLanguageChanged = () => forceUpdate({});
    i18nInstance.on('languageChanged', onLanguageChanged);
    return () => {
      i18nInstance.off('languageChanged', onLanguageChanged);
    };
  }, [i18nInstance]);

  const language = i18nInstance?.language?.startsWith('vi') ? 'vi' : 'en';

  const locale = language === 'vi' ? 'vi-VN' : 'en-GB';

  const t = useCallback(
    (key: string, vars?: TranslateVars): string => {
      const text =
        i18nInstance && isReady
          ? i18nInstance.t(`${NAMESPACE}:${key}`, {
              interpolation: { escapeValue: false },
            })
          : (lookup(xtreakTranslations.en, key) ?? key);
      return interpolate(text, vars);
    },
    // `language` makes `t` change identity on a language switch.
    [i18nInstance, isReady, language]
  );

  return { t, isReady, language, locale, i18n: i18nInstance };
}
