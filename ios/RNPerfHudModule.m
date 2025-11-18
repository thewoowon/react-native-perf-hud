#import "RNPerfHudModule.h"
#import <QuartzCore/QuartzCore.h>
#import <mach/mach.h>

@interface RNPerfHudModule()
@property (nonatomic, strong) CADisplayLink *displayLink;
@property (nonatomic, assign) NSInteger frameCount;
@property (nonatomic, assign) CFTimeInterval lastTimestamp;
@property (nonatomic, assign) double currentFps;
@end

@implementation RNPerfHudModule

RCT_EXPORT_MODULE(RNPerfHudModule);

+ (BOOL)requiresMainQueueSetup
{
    return YES;
}

RCT_EXPORT_METHOD(startMonitoring)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.displayLink) {
            return;
        }

        self.frameCount = 0;
        self.lastTimestamp = CACurrentMediaTime();
        self.currentFps = 60.0;

        self.displayLink = [CADisplayLink displayLinkWithTarget:self selector:@selector(displayLinkTick:)];
        [self.displayLink addToRunLoop:[NSRunLoop mainRunLoop] forMode:NSRunLoopCommonModes];
    });
}

RCT_EXPORT_METHOD(stopMonitoring)
{
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.displayLink) {
            [self.displayLink invalidate];
            self.displayLink = nil;
        }
    });
}

RCT_EXPORT_METHOD(getCurrentFps:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    resolve(@(self.currentFps));
}

RCT_EXPORT_METHOD(getMemoryUsage:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    struct mach_task_basic_info info;
    mach_msg_type_number_t size = MACH_TASK_BASIC_INFO_COUNT;
    kern_return_t kerr = task_info(mach_task_self(),
                                   MACH_TASK_BASIC_INFO,
                                   (task_info_t)&info,
                                   &size);

    if (kerr == KERN_SUCCESS) {
        // Return memory in bytes
        double memoryMB = (double)info.resident_size / (1024.0 * 1024.0);
        resolve(@(memoryMB));
    } else {
        reject(@"memory_error", @"Failed to get memory info", nil);
    }
}

- (void)displayLinkTick:(CADisplayLink *)link
{
    self.frameCount++;

    CFTimeInterval currentTime = link.timestamp;
    CFTimeInterval elapsed = currentTime - self.lastTimestamp;

    // Update FPS every second
    if (elapsed >= 1.0) {
        self.currentFps = (double)self.frameCount / elapsed;
        self.frameCount = 0;
        self.lastTimestamp = currentTime;
    }
}

- (void)dealloc
{
    [self.displayLink invalidate];
}

@end
