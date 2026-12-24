// * بعد إعادة تشغيل الهاتف أو تغيير الوقت
package com.rafiqalmumin.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        AlarmScheduler.scheduleFromPrefs(context);
        Widgets.updateAll(context);
        Widgets.scheduleTick(context);
    }
}
