// بعد إعادة تشغيل الهاتف أو تغيير الوقت/المنطقة: المنبهات ضاعت أو بطلت
// أوقاتها، فنعيد توليد 8 أيام من الإعدادات المحفوظة قسرًا
package com.rafiqalmumin.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        AlarmScheduler.scheduleFromPrefs(context, true);
        Widgets.updateAll(context);
        Widgets.scheduleTick(context);
    }
}
